const connectDB = require('../config/connectDB');
const app = require('../app');

module.exports = async (req, res) => {
  try {
    await connectDB();
    return app(req, res);
  } catch (error) {
    console.error('Serverless handler DB error:', error.message);
    return res.status(500).json({
      status: 'error',
      message: 'Database connection failed',
    });
  }
};

