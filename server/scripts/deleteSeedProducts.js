const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const mongoose = require('mongoose');
const chalk = require('chalk');
const connectDB = require('../config/connectDB');
const Product = require('../features/products/products.model');

const runDelete = async () => {
  const deleteAll = process.argv.includes('--all');
  const filter = deleteAll ? {} : { isSeeded: true };

  try {
    await connectDB();
    const result = await Product.deleteMany(filter);

    console.log(
      chalk.yellow.bold(
        `Deleted ${result.deletedCount} ${deleteAll ? 'total' : 'seeded'} products from MongoDB.`
      )
    );
  } catch (error) {
    console.error(chalk.red.bold(`Delete failed: ${error.message}`));
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

runDelete();
