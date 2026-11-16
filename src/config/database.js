import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDatabase = async () => {
  try {
    await mongoose.connect(env.MONGODB_URI);

    console.log("MongoDB connnected successfully");

    return mongoose.connection;
  } catch (error) {
    console.error("MongoDB connection failed: ", error.message);
    throw error;
  }
};
