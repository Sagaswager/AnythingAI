import mongoose from "mongoose";
import dns from "dns";

// Force IPv4 DNS resolution to avoid Windows DNS issues
dns.setDefaultResultOrder("ipv4first");

const connectDB = async (): Promise<void> => {
  try {
    const mongoURI: string | undefined = process.env.MONGO_DB_URI;

    if (!mongoURI) {
      throw new Error("MONGO_DB_URI is not defined in environment variables");
    }

    console.log("Attempting to connect to MongoDB...");

    // Add connection options for better reliability and IPv4 preference
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 30000, // 30 seconds timeout
      socketTimeoutMS: 45000, // 45 seconds socket timeout
      family: 4, // Force IPv4 to avoid IPv6 issues on Windows
    });


  
    
    process.exit(1);
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error);
    process.exit(1);
  }
};

export default connectDB;
