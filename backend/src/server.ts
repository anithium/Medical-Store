import "dotenv/config";
import mongoose from "mongoose";
import { createApp } from "./app.js";

const port = Number(process.env.API_PORT ?? 5000);
const app = createApp();

async function start() {
  const mongoUri = process.env.MONGODB_URI;
  if (mongoUri) {
    await mongoose.connect(mongoUri);
    console.info("Connected to MongoDB");
  } else {
    console.warn("MONGODB_URI is not set; starting API in health-check-only mode.");
  }

  app.listen(port, () => console.info(`Medical Store API listening on :${port}`));
}

start().catch((error: unknown) => {
  console.error("Failed to start API", error);
  process.exit(1);
});
