import mongoose from "mongoose";
import dns from "dns";
import env from "./env.js";

// Fix Windows Node.js DNS SRV record lookup issue for MongoDB Atlas
try {
  dns.setServers(["8.8.8.8", "1.1.1.1", "8.8.4.4"]);
  dns.setDefaultResultOrder("ipv4first");
} catch (e) {
  console.warn("Could not set custom DNS servers:", e.message);
}

const connectDB = async () => {
  try {
    const uri = env.MONGO_URI;
    if (!uri) {
      console.warn("⚠️ MONGO_URI is not set in environment variables.");
      return;
    }

    console.log("⏳ Connecting to MongoDB Atlas...");
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      family: 4,
    });

    console.log(`✅ MongoDB connected successfully: ${mongoose.connection.host}`);
  } catch (err) {
    console.error(`❌ MongoDB Connection Error: ${err.message}`);
    console.warn(`💡 Tip: If you see ECONNREFUSED DNS error, check your internet connection or IP whitelist in MongoDB Atlas.`);
  }
};

mongoose.connection.on("disconnected", () => {
  console.log("⚠️ MongoDB disconnected");
});

mongoose.connection.on("error", (err) => {
  console.error(`❌ MongoDB error: ${err.message}`);
});

export default connectDB;
