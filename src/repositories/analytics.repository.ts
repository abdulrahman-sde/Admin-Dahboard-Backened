import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import type {
  RawOrderMetrics,
  RawProductMetrics,
  RawSessionMetrics,
} from "../types/job.types.js";

export const analyticsRepository = {
  // 1. Order Metrics
  async getOrderMetrics(startOfDay: Date, endOfDay: Date) {
    const rawOrderMetrics = (await prisma.order.aggregateRaw({
      pipeline: [
        {
          $match: {
            createdAt: {
              $gte: { $date: startOfDay.toISOString() },
              $lt: { $date: endOfDay.toISOString() },
            },
          },
        },
        // Join with customers to determine new vs returning stats
        {
          $lookup: {
            from: "customers",
            localField: "customerId",
            foreignField: "_id",
            as: "customerInfo",
          },
        },
        { $unwind: "$customerInfo" },
        {
          $facet: {
            totalStats: [
              {
                $group: {
                  _id: null,
                  totalOrders: { $sum: 1 },
                  totalSales: { $sum: "$totalAmount" },
                },
              },
            ],
            completedOrders: [
              { $match: { fulfillmentStatus: "DELIVERED" } },
              { $count: "count" },
            ],
            cancelledOrders: [
              { $match: { fulfillmentStatus: "CANCELED" } },
              { $count: "count" },
            ],
            pendingOrders: [
              { $match: { fulfillmentStatus: "PENDING" } },
              { $count: "count" },
            ],
            processingOrders: [
              { $match: { fulfillmentStatus: "PROCESSING" } },
              { $count: "count" },
            ],
            shippedOrders: [
              { $match: { fulfillmentStatus: "SHIPPED" } },
              { $count: "count" },
            ],
            // New Orders: Orders where customer was created today
            newOrders: [
              {
                $match: {
                  "customerInfo.createdAt": {
                    $gte: { $date: startOfDay.toISOString() },
                  },
                },
              },
              { $count: "count" },
            ],
            // Returning Customers: Distinct customers who ordered today but created before today
            returningCustomers: [
              {
                $match: {
                  "customerInfo.createdAt": {
                    $lt: { $date: startOfDay.toISOString() },
                  },
                },
              },
              { $group: { _id: "$customerId" } },
              { $count: "count" },
            ],
          },
        },
        {
          $project: {
            totalOrders: { $arrayElemAt: ["$totalStats.totalOrders", 0] },
            totalSales: { $arrayElemAt: ["$totalStats.totalSales", 0] },
            completedOrders: { $arrayElemAt: ["$completedOrders.count", 0] },
            cancelledOrders: { $arrayElemAt: ["$cancelledOrders.count", 0] },
            pendingOrders: { $arrayElemAt: ["$pendingOrders.count", 0] },
            processingOrders: { $arrayElemAt: ["$processingOrders.count", 0] },
            shippedOrders: { $arrayElemAt: ["$shippedOrders.count", 0] },
            newOrders: { $arrayElemAt: ["$newOrders.count", 0] },
            returningCustomers: {
              $arrayElemAt: ["$returningCustomers.count", 0],
            },
          },
        },
      ],
    })) as unknown as RawOrderMetrics[];

    const metrics = rawOrderMetrics[0] || {};

    return {
      totalOrders: Number(metrics.totalOrders || 0),
      totalSales: Number(metrics.totalSales || 0),
      completedOrders: Number(metrics.completedOrders || 0),
      cancelledOrders: Number(metrics.cancelledOrders || 0),
      pendingOrders: Number(metrics.pendingOrders || 0),
      processingOrders: Number(metrics.processingOrders || 0),
      shippedOrders: Number(metrics.shippedOrders || 0),
      newOrders: Number(metrics.newOrders || 0),
      returningCustomers: Number(metrics.returningCustomers || 0),
    };
  },

  // 2. Product Metrics
  async getProductMetrics({
    startOfDay,
    endOfDay,
  }: {
    startOfDay: Date;
    endOfDay: Date;
  }) {
    const rawProductMetrics = (await prisma.product.aggregateRaw({
      pipeline: [
        // Filter: Products created today
        {
          $match: {
            createdAt: {
              $gte: { $date: startOfDay },
              $lt: { $date: endOfDay },
            },
          },
        },

        // Calculate: Run 3 counts in parallel
        {
          $facet: {
            // Count all products
            totalProducts: [{ $count: "count" }],

            // Count in-stock products (quantity > 0)
            inStockProducts: [
              { $match: { stockQuantity: { $gt: 0 } } },
              { $count: "count" },
            ],

            // Count out-of-stock products (quantity = 0)
            outOfStockProducts: [
              { $match: { stockQuantity: 0 } },
              { $count: "count" },
            ],
          },
        },

        // Transform: Extract numbers from arrays
        {
          $project: {
            totalProducts: {
              $arrayElemAt: ["$totalProducts.count", 0],
            },
            inStockProducts: {
              $arrayElemAt: ["$inStockProducts.count", 0],
            },
            outOfStockProducts: {
              $arrayElemAt: ["$outOfStockProducts.count", 0],
            },
          },
        },
      ],
    })) as unknown as RawProductMetrics[];

    const metrics = rawProductMetrics[0] || {};

    return {
      totalProducts: Number(metrics.totalProducts || 0),
      inStockProducts: Number(metrics.inStockProducts || 0),
      outOfStockProducts: Number(metrics.outOfStockProducts || 0),
    };
  },

  // 3. Customer Metrics
  // 3. Customer Metrics (New Customers Only - Returning handled in orders)
  async getNewCustomersCount(startOfDay: Date, endOfDay: Date) {
    return prisma.customer.count({
      where: { createdAt: { gte: startOfDay, lt: endOfDay } },
    });
  },

  // 4. Session Metrics
  async getSessionMetrics(startOfDay: Date, endOfDay: Date) {
    // Combine Session Counts into one Aggregation
    const rawSessionMetrics = (await prisma.session.aggregateRaw({
      pipeline: [
        {
          $match: {
            startedAt: {
              $gte: { $date: startOfDay.toISOString() },
              $lt: { $date: endOfDay.toISOString() },
            },
          },
        },
        {
          $facet: {
            totalVisits: [{ $count: "count" }],
            uniqueVisits: [
              { $group: { _id: "$visitorId" } },
              { $count: "count" },
            ],
          },
        },
        {
          $project: {
            totalVisits: { $arrayElemAt: ["$totalVisits.count", 0] },
            uniqueVisits: { $arrayElemAt: ["$uniqueVisits.count", 0] },
          },
        },
      ],
    })) as unknown as RawSessionMetrics[];

    const sessionStats = rawSessionMetrics[0] || {};

    // Page views must be queried from session_events
    const totalPageViews = await prisma.sessionEvent.count({
      where: {
        timestamp: { gte: startOfDay, lt: endOfDay },
        eventType: "page_view",
      },
    });

    return {
      totalVisits: Number(sessionStats.totalVisits || 0),
      uniqueVisits: Number(sessionStats.uniqueVisits || 0),
      totalPageViews,
    };
  },

  // 5. Upsert daily metrics
  async upsertDailyMetrics(
    date: Date,
    data: Omit<Prisma.DailyMetricsCreateInput, "date">
  ) {
    return prisma.dailyMetrics.upsert({
      where: { date },
      update: data,
      create: {
        date,
        ...data,
      },
    });
  },
};
