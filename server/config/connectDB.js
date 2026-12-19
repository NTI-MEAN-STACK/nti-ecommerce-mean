const dns = require('dns');
const mongoose = require('mongoose');

let chalk = null;
try {
  chalk = require('chalk');
} catch {
  // chalk is a devDependency; fallback to plain console output in production
}

// Fix Windows/ISP DNS resolution issues with mongodb+srv:// SRV records
if (process.platform === 'win32') {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}

// Cache connection promise across Vercel serverless warm invocations
let connectionPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing in environment variables');
    }

    connectionPromise = mongoose.connect(process.env.MONGO_URI);
    const conn = await connectionPromise;

    const msg = `MongoDB Connected: ${conn.connection.host} | DB: ${conn.connection.name}`;
    console.log(chalk ? chalk.green.bold(msg) : msg);
    return conn;
  } catch (error) {
    connectionPromise = null;
    const msg = `MongoDB Connection Error: ${error.message}`;
    console.error(chalk ? chalk.red.bold(msg) : msg);

    if (!process.env.VERCEL) {
      process.exit(1);
    }
    throw error;
  }
};

mongoose.connection.on('disconnected', () => {
  const msg = 'MongoDB disconnected';
  console.log(chalk ? chalk.yellow(msg) : msg);
});

mongoose.connection.on('error', (err) => {
  const msg = `MongoDB runtime error: ${err.message}`;
  console.error(chalk ? chalk.red(msg) : msg);
});

module.exports = connectDB;
