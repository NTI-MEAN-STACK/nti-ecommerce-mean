require('dotenv').config();
const chalk = require('chalk');

const connectDB = require('./config/connectDB');
const app = require('./app');

const PORT = process.env.PORT || 3000;
let server;

const startServer = async () => {
  await connectDB();

  server = app.listen(PORT, () => {
    console.log(
      chalk.cyan.bold(
        `Server running on http://localhost:${PORT} [${process.env.NODE_ENV || 'development'}]`
      )
    );
  });
};

process.on('unhandledRejection', (err) => {
  console.error(chalk.red.bold(`UNHANDLED REJECTION: ${err.name} - ${err.message}`));
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

startServer();
