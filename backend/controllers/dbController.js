import mongoose from "mongoose";
import dns from "dns";

dns.setDefaultResultOrder("ipv4first");

const SHARDS = [
  "ac-uu2lx7j-shard-00-00.cu66g7c.mongodb.net",
  "ac-uu2lx7j-shard-00-01.cu66g7c.mongodb.net",
  "ac-uu2lx7j-shard-00-02.cu66g7c.mongodb.net",
];

const buildDirectURI = (shard) => {
  const creds = "freelancer:9063403004";
  return `mongodb://${creds}@${shard}:27017/skillswap?directConnection=true&tls=true&authSource=admin`;
};

const connectDB = async () => {
  // Try each shard until we find the primary (writable node)
  for (const shard of SHARDS) {
    try {
      const uri = buildDirectURI(shard);
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000,
        family: 4,
      });
      // Verify it's the primary by attempting a lightweight write check
      await mongoose.connection.db.command({ isMaster: 1 });
      const status = await mongoose.connection.db.command({ isMaster: 1 });
      if (status.ismaster) {
        console.log(`Connected to MongoDB primary: ${shard}`);
        return;
      }
      // Not primary — disconnect and try next
      await mongoose.disconnect();
    } catch (err) {
      console.log(`Shard ${shard} failed: ${err.message}`);
      try { await mongoose.disconnect(); } catch (_) {}
    }
  }
  console.error("Could not find a writable MongoDB primary node.");
};

export default connectDB;