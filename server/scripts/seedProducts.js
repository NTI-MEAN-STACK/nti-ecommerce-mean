const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const mongoose = require('mongoose');
const chalk = require('chalk');
const connectDB = require('../config/connectDB');
const Product = require('../features/products/products.model');

const SOURCE_BUCKETS = {
  clothes: ['mens-shirts', 'womens-dresses', 'tops', 'mens-watches'],
  electronics: ['laptops', 'mobile-accessories', 'tablets', 'smartphones'],
  sports: ['mens-shoes', 'womens-shoes', 'sports-accessories'],
};

const fetchBucket = async (targetCategory, slugs) => {
  const responses = await Promise.all(
    slugs.map(async (slug) => {
      const res = await fetch(`https://dummyjson.com/products/category/${slug}`);
      if (!res.ok) {
        throw new Error(`Failed to fetch ${slug}: HTTP ${res.status}`);
      }
      const data = await res.json();
      return (data.products || []).map((item) => ({
        title: item.title,
        description: item.description,
        priceEgp: Math.max(Math.round((item.price * 48) / 10) * 10, 250),
        category: targetCategory,
        stock: typeof item.stock === 'number' && item.stock > 0 ? item.stock : 15,
        imageUrl: item.thumbnail || (item.images && item.images[0]),
      }));
    })
  );

  return responses
    .flat()
    .filter((p) => p.imageUrl && /^https?:\/\//.test(p.imageUrl));
};

const buildProducts = async (count = 100) => {
  const [clothesList, electronicsList, sportsList] = await Promise.all([
    fetchBucket('clothes', SOURCE_BUCKETS.clothes),
    fetchBucket('electronics', SOURCE_BUCKETS.electronics),
    fetchBucket('sports', SOURCE_BUCKETS.sports),
  ]);

  if (!clothesList.length || !electronicsList.length || !sportsList.length) {
    throw new Error('Could not fetch real products for all 3 categories');
  }

  // Pick a clean, symmetrical studio hero product first ("Apple AirPods Max Silver")
  const preferredIdx = electronicsList.findIndex((item) =>
    item.title.toLowerCase().includes('apple airpods max silver')
  );
  const featuredFirst =
    preferredIdx !== -1
      ? electronicsList.splice(preferredIdx, 1)[0]
      : electronicsList.shift();

  // Round-robin interleave remaining items: Clothes, Sports, Electronics, ...
  const interleaved = [featuredFirst];
  const maxLen = Math.max(clothesList.length, electronicsList.length, sportsList.length);
  for (let i = 0; i < maxLen; i++) {
    if (clothesList.length) interleaved.push(clothesList[i % clothesList.length]);
    if (sportsList.length) interleaved.push(sportsList[i % sportsList.length]);
    if (electronicsList.length) interleaved.push(electronicsList[i % electronicsList.length]);
  }

  const batchId = Date.now().toString().slice(-4);
  const now = Date.now();
  const items = [];

  for (let i = 0; i < count; i++) {
    const source = interleaved[i % interleaved.length];
    const cycle = Math.floor(i / interleaved.length) + 1;
    const suffix = cycle > 1 ? ` (Batch ${batchId}-${cycle})` : '';

    // Position 0 gets newest timestamp (now), so it appears #1 on Home & Page 1
    const timestamp = new Date(now - i * 1000);
    const rawDesc =
      source.description && source.description.length >= 10
        ? source.description
        : `${source.title} — verified quality item in our ${source.category} collection.`;

    items.push({
      name: `${source.title}${suffix}`.slice(0, 100),
      description: rawDesc.slice(0, 1000),
      price: source.priceEgp,
      category: source.category,
      // 1 out of 12 items (starting at index 11) is out of stock
      stock: (i + 1) % 12 === 0 ? 0 : source.stock,
      image: {
        url: source.imageUrl,
        public_id: null,
      },
      isDeleted: false,
      isSeeded: true,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  }

  return items;
};

const runSeed = async () => {
  const amount = Math.max(parseInt(process.argv[2], 10) || 100, 1);

  try {
    await connectDB();
    console.log(chalk.cyan('Fetching real Fashion, Electronics & Sports catalog...'));
    const products = await buildProducts(amount);
    const inserted = await Product.insertMany(products);

    console.log(
      chalk.green.bold(
        `Inserted ${inserted.length} diverse real-image products (starting with Fashion)!`
      )
    );
  } catch (error) {
    console.error(chalk.red.bold(`Seed failed: ${error.message}`));
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

runSeed();
