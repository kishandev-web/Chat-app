import mongoose from "mongoose";

export const connectDB = async (req, res) => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 10000 // optional
    });
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.log(error)
    process.exit(1);
  }
}