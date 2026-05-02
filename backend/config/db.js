const mongoose = require("mongoose");
const dns = require("dns");

// Force public DNS resolvers for SRV lookups.
// Some Windows installs (corporate DNS, VPN, ISP resolvers) refuse SRV queries
// from Node, causing `querySrv ECONNREFUSED`. Using Google + Cloudflare avoids that.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

// Retry configuration
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 2000; // 2 seconds between retries

/**
 * Attempt to connect with retry logic
 * @param {string} uri - MongoDB connection URI
 * @param {number} retries - Current retry attempt (0-based)
 * @param {string} connectionType - Description of connection type (SRV or Standard)
 * @returns {Promise<Object>} - Mongoose connection object
 */
const connectWithRetry = async (uri, retries = 0, connectionType) => {
  try {
    console.log(
      `[${connectionType}] Attempting connection (attempt ${retries + 1}/${MAX_RETRIES})...`
    );

    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    console.log(
      `✓ [${connectionType}] Successfully connected to MongoDB at ${conn.connection.host}`
    );
    return conn;
  } catch (error) {
    const isLastRetry = retries === MAX_RETRIES - 1;

    console.error(
      `✗ [${connectionType}] Attempt ${retries + 1}/${MAX_RETRIES} failed: ${error.message}`
    );

    if (isLastRetry) {
      throw error;
    }

    // Wait before retrying
    console.log(`  Waiting ${RETRY_DELAY_MS}ms before retry...`);
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));

    return connectWithRetry(uri, retries + 1, connectionType);
  }
};

/**
 * Main connection handler with SRV fallback
 * Attempts SRV first (Atlas default), then falls back to standard connection
 */
const connectDB = async () => {
  const mongoUriSrv = process.env.MONGO_URI_SRV;
  const mongoUriStandard = process.env.MONGO_URI_STANDARD;

  if (!mongoUriSrv && !mongoUriStandard) {
    console.error(
      "❌ ERROR: No MongoDB URI found in environment variables."
    );
    console.error(
      "   Please set either MONGO_URI_SRV or MONGO_URI_STANDARD in .env"
    );
    process.exit(1);
  }

  // Try SRV connection first (MongoDB Atlas default)
  if (mongoUriSrv) {
    try {
      await connectWithRetry(mongoUriSrv, 0, "SRV");
      return; // Success
    } catch (srvError) {
      console.error("\n⚠ SRV connection failed after all retries.");

      // If no fallback is available, exit
      if (!mongoUriStandard) {
        console.error("❌ No fallback URI available. Exiting.");
        process.exit(1);
      }

      console.log("→ Attempting fallback to Standard connection...\n");
    }
  }

  // Try standard connection as fallback
  if (mongoUriStandard) {
    try {
      await connectWithRetry(mongoUriStandard, 0, "Standard");
      return; // Success
    } catch (standardError) {
      console.error(
        "\n❌ Both SRV and Standard connections failed. Exiting."
      );
      process.exit(1);
    }
  }

  console.error("❌ No valid MongoDB connection could be established.");
  process.exit(1);
};

module.exports = connectDB;
