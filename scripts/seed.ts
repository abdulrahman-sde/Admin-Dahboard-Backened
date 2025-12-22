import { prisma } from "../src/lib/prisma.js";

async function main() {
  // --- UTILITY: Reliable Unsplash Image Loader ---
  const getImg = (id, w = 1200, h = 800) =>
    `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80&w=${w}&h=${h}`;

  // 1. Updated Category Mapping with correct IDs and Slugs
  const categoryData = [
    {
      id: "693abc0a9b4893f740757186",
      name: "Cosmetics",
      slug: "cosmetics",
      imgId: "1522335789218-0315163f548d",
    },
    {
      id: "693abcab5a8fb088624ab625",
      name: "Electronics",
      slug: "electronics",
      imgId: "1498049794561-7780e7231661",
    },
    {
      id: "69468a93925814db11d2c619",
      name: "Home & Living",
      slug: "home",
      imgId: "1583847268964-b28dc8f51f92",
    },
    {
      id: "69468a94925814db11d2c61a",
      name: "Apparel",
      slug: "apparel",
      imgId: "1445205270226-eb32c42e6ef1",
    },
    {
      id: "69468a96925814db11d2c61b",
      name: "Outdoors",
      slug: "outdoors",
      imgId: "1501555088652-021faa106b9b",
    },
    {
      id: "69468a96925814db11d2c61c",
      name: "Accessories",
      slug: "accessories",
      imgId: "1523275335684-37898b6baf30",
    },
  ];

  const categories = {};
  for (const cat of categoryData) {
    categories[cat.slug] = await prisma.category.upsert({
      where: { id: cat.id },
      update: { image: getImg(cat.imgId), slug: cat.slug },
      create: {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        image: getImg(cat.imgId),
        description: `${cat.name} department products`,
      },
    });
  }

  // 2. 30 New Products with Verified Image IDs
  const productData = [
    // --- COSMETICS (5) ---
    {
      name: "Organic Rose Serum",
      sku: "COS-001",
      price: 42.0,
      cat: "cosmetics",
      img: "1570172619674-3e28e7a4bb2a",
    },
    {
      name: "Matte Lipstick - Ruby",
      sku: "COS-002",
      price: 24.5,
      cat: "cosmetics",
      img: "1586790170044-7981605b769c",
    },
    {
      name: "Hydrating Facial Cream",
      sku: "COS-003",
      price: 38.0,
      cat: "cosmetics",
      img: "1556228578-0020150d0672",
    },
    {
      name: "Mineral Eyeshadow",
      sku: "COS-004",
      price: 29.0,
      cat: "cosmetics",
      img: "1512496015851-a90fb38ba796",
    },
    {
      name: "Daily Cleansing Foam",
      sku: "COS-005",
      price: 19.99,
      cat: "cosmetics",
      img: "1556229162-3544078117fb",
    },

    // --- ELECTRONICS (5) ---
    {
      name: "Wireless Pro Headphones",
      sku: "ELE-001",
      price: 299.0,
      cat: "electronics",
      img: "1505740420928-5e560c06d30e",
    },
    {
      name: "Minimalist Smartwatch",
      sku: "ELE-002",
      price: 159.0,
      cat: "electronics",
      img: "1523275335684-37898b6baf30",
    },
    {
      name: "Gaming Mech Keyboard",
      sku: "ELE-003",
      price: 125.0,
      cat: "electronics",
      img: "1511467687858-23d96c32e4ae",
    },
    {
      name: "Portable Speaker Gen 2",
      sku: "ELE-004",
      price: 89.0,
      cat: "electronics",
      img: "1608156619599-7967a78317d0",
    },
    {
      name: "Noise Cancelling Earbuds",
      sku: "ELE-005",
      price: 145.0,
      cat: "electronics",
      img: "1585333127-b1183087a087",
    },

    // --- HOME & LIVING (5) ---
    {
      name: "Nordic Desk Lamp",
      sku: "HOM-001",
      price: 75.0,
      cat: "home",
      img: "1534073828943-f801091bb71c",
    },
    {
      name: "Woven Cotton Throw",
      sku: "HOM-002",
      price: 35.0,
      cat: "home",
      img: "1580302521371-3a6032486148",
    },
    {
      name: "Geometric Wall Art",
      sku: "HOM-003",
      price: 120.0,
      cat: "home",
      img: "1579783902614-a3fb3927b6a5",
    },
    {
      name: "Velvet Lounge Pillow",
      sku: "HOM-004",
      price: 45.0,
      cat: "home",
      img: "1584103242199-ae9167d96c35",
    },
    {
      name: "Handmade Ceramic Vase",
      sku: "HOM-005",
      price: 58.0,
      cat: "home",
      img: "1581216634722-19e5927e1f41",
    },

    // --- APPAREL (5) ---
    {
      name: "Selvedge Denim Jacket",
      sku: "APP-001",
      price: 95.0,
      cat: "apparel",
      img: "1576909614481-ca39b0934f01",
    },
    {
      name: "Merino Wool Sweater",
      sku: "APP-002",
      price: 110.0,
      cat: "apparel",
      img: "1539533377815-5272424e1f4e",
    },
    {
      name: "Classic White Tee",
      sku: "APP-003",
      price: 22.0,
      cat: "apparel",
      img: "1521572163474-6864f9cf17ab",
    },
    {
      name: "Leather Chelsea Boots",
      sku: "APP-004",
      price: 185.0,
      cat: "apparel",
      img: "1560760650-552afb18c24b",
    },
    {
      name: "Linen Sundress",
      sku: "APP-005",
      price: 68.0,
      cat: "apparel",
      img: "1515372039744-8e7fca07c690",
    },

    // --- OUTDOORS (5) ---
    {
      name: "All-Weather Tent",
      sku: "OUT-001",
      price: 210.0,
      cat: "outdoors",
      img: "1478131143022-51931a477f8a",
    },
    {
      name: "Adventure Backpack 45L",
      sku: "OUT-002",
      price: 135.0,
      cat: "outdoors",
      img: "1551632810-03965bb61c22",
    },
    {
      name: "Down Sleeping Bag",
      sku: "OUT-003",
      price: 155.0,
      cat: "outdoors",
      img: "1441974231531-1e2717ad9059",
    },
    {
      name: "Camping Gas Stove",
      sku: "OUT-004",
      price: 49.0,
      cat: "outdoors",
      img: "1555507036-313137baa065",
    },
    {
      name: "Collapsible Trekking Poles",
      sku: "OUT-005",
      price: 62.0,
      cat: "outdoors",
      img: "1536431311701-0437a7006205",
    },

    // --- ACCESSORIES (5) ---
    {
      name: "Canvas Satchel",
      sku: "ACC-001",
      price: 72.0,
      cat: "accessories",
      img: "1547949009-c29c75775c0c",
    },
    {
      name: "Aviator Sunglasses",
      sku: "ACC-002",
      price: 125.0,
      cat: "accessories",
      img: "1511499767335-2f801807b1f1",
    },
    {
      name: "Minimalist Leather Wallet",
      sku: "ACC-003",
      price: 45.0,
      cat: "accessories",
      img: "1624221530701-227e78460643",
    },
    {
      name: "Solar Field Watch",
      sku: "ACC-004",
      price: 195.0,
      cat: "accessories",
      img: "1524805444758-06cb0134167a",
    },
    {
      name: "Wool Felt Fedora",
      sku: "ACC-005",
      price: 55.0,
      cat: "accessories",
      img: "1533827432537-b2905146dbfe",
    },
  ];

  for (const p of productData) {
    const category = categories[p.cat];
    if (!category) continue;

    await prisma.product.upsert({
      where: { sku: p.sku },
      update: {
        images: [getImg(p.img)],
        thumbnail: getImg(p.img, 400, 400),
      },
      create: {
        name: p.name,
        slug: p.sku.toLowerCase().replace("-", "-"),
        sku: p.sku,
        description: `Premium ${p.name} designed for durability and style.`,
        price: p.price,
        costPrice: p.price * 0.45,
        stockQuantity: Math.floor(Math.random() * 200) + 20,
        images: [getImg(p.img)],
        thumbnail: getImg(p.img, 400, 400),
        categoryId: category.id,
        tags: [p.cat, "new-arrival"],
        status: "ACTIVE",
        isFeatured: Math.random() > 0.8,
      },
    });
  }

  console.log(
    "✅ Update complete: Categories and 30 products synced with high-quality images."
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
