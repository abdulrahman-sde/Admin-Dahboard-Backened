import cron from "node-cron";
import { getYesterdayRange } from "../utils/date.utils.js";
import { calculateAndSaveDailyMetrics } from "../services/analytics/analytics.service.js";

const calculateDailyMetrics = async () => {
  const { startOfDay, endOfDay } = getYesterdayRange();
  try {
    await calculateAndSaveDailyMetrics(startOfDay, endOfDay);
  } catch (error) {
    console.error("Error calculating daily metrics:", error);
  }
};

// Run at 00:05 AM every day
cron.schedule("5 0 * * *", calculateDailyMetrics);

// Run immediately in dev mode for testing
if (process.env.NODE_ENV !== "production") {
  // calculateDailyMetrics();
}
