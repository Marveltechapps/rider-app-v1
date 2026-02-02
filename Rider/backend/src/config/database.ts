import mongoose from "mongoose";
import { env } from "./env.js";

let isConnected = false;

export const connectDatabase = async () => {
  if (isConnected && mongoose.connection.readyState === 1) {
    console.log("📦 Using existing MongoDB connection");
    return;
  }

  try {
    const mongoUri = env.MONGO_URI;
    
    if (!mongoUri) {
      throw new Error("MONGO_URI is not configured. Please set it in environment variables.");
    }

    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      maxPoolSize: 20, // Increased for better concurrency
      minPoolSize: 5, // Increased minimum pool size
      maxIdleTimeMS: 30000,
      retryWrites: true,
      w: "majority",
    });

    isConnected = true;
    const dbName = mongoose.connection.db?.databaseName || "unknown";
    const isAtlas = mongoUri.includes("mongodb+srv");
    console.log(`✅ MongoDB ${isAtlas ? "Atlas" : ""} connected successfully`);
    console.log(`📊 Database: ${dbName}`);

    mongoose.connection.on("error", (error) => {
      console.error("❌ MongoDB connection error:", error);
      isConnected = false;
    });

    mongoose.connection.on("disconnected", () => {
      console.warn("⚠️  MongoDB disconnected");
      isConnected = false;
    });

    mongoose.connection.on("reconnected", () => {
      console.log("🔄 MongoDB reconnected");
      isConnected = true;
    });
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error);
    throw error;
  }
};

export const disconnectDatabase = async () => {
  if (!isConnected) {
    return;
  }

  try {
    await mongoose.disconnect();
    isConnected = false;
    console.log("✅ MongoDB disconnected");
  } catch (error) {
    console.error("❌ MongoDB disconnect error:", error);
    throw error;
  }
};

