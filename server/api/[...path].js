const app = require('../server');
const connectDB = require('../config/db');

let connectionPromise;

module.exports = async (req, res) => {
  try {
    if (!connectionPromise) {
      connectionPromise = connectDB().catch((err) => {
        connectionPromise = null;
        throw err;
      });
    }

    await connectionPromise;
    return app(req, res);

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: 'Database connection failed'
    });
  }
};
