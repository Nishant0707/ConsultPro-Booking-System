import dns from "node:dns";
import mongoose from "mongoose";
import dotenv from "dotenv";

dns.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);

dotenv.config();

console.log("Testing MongoDB connection...");
console.log(
  "URI Loaded:",
  process.env.MONGO_URI?.replace(/:\/\/([^:]+):([^@]+)@/, "://$1:****@")
);

try {
  const connection = await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 20000,
    connectTimeoutMS: 20000,
    socketTimeoutMS: 45000,
  });

  console.log("✅ MongoDB connected successfully");
  console.log("Host:", connection.connection.host);

  await mongoose.disconnect();
  process.exit(0);
} catch (error) {
  console.error("❌ MongoDB connection failed");
  console.error("Name:", error.name);
  console.error("Message:", error.message);
  console.error("Code:", error.code);

  if (error.reason?.servers) {
    console.error("\n--- Per server errors ---");

    for (const [serverName, serverDescription] of error.reason.servers) {
      console.error(`\nServer: ${serverName}`);
      console.error("Type:", serverDescription.type);

      if (serverDescription.error) {
        console.error("Error name:", serverDescription.error.name);
        console.error("Error message:", serverDescription.error.message);
        console.error("Error code:", serverDescription.error.code);
        console.error("Error stack:", serverDescription.error.stack);
      } else {
        console.error("Error: No specific server error");
      }
    }
  }

  process.exit(1);
}