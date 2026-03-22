import mongoose from "mongoose";

const connectDB = async (): Promise<void> => {
  const mongoUri = process.env.MONGODB_URI ?? process.env.DATABASE_URI;

  if (!mongoUri) {
    throw new Error(
      "MongoDB connection URI is missing. Set MONGODB_URI (or DATABASE_URI).",
    );
  }

  await mongoose.connect(mongoUri);
};

mongoose.connection.on("disconnected", () => {
  console.log("MongoDB disconnected");
});

mongoose.connection.on("error", (err) => {
  console.error("MongoDB error:", err);
});

export { connectDB };
