const mongoose = require("mongoose");
let connectionPromise;

async function connectDatabase() {
  const uri = process.env.DATABASE_URL || process.env.db_cloud;
  if (!uri) {
    throw new Error("Set MONGODB_URI in backend/.env");
  }

  if (mongoose.connection.readyState === 1) return mongoose;
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(uri, { tls: true, retryWrites: false })
      .then(() => {
        console.log("Connected to MongoDB");
        return mongoose;
      })
      .catch((error) => {
        connectionPromise = undefined;
        throw error;
      });
  }
  return connectionPromise;
}

module.exports = { connectDatabase, mongoose };
