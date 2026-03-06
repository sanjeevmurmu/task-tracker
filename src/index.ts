import app from "./app";
import { connectDB } from "./config/database";
import { connectRedis } from "./config/redis";
import { env } from "./config/env";

const start = async (): Promise<void> => {
  await connectDB();
  await connectRedis();

  app.listen(env.port, () => {
    console.log(`🚀 Server running on port ${env.port} [${env.nodeEnv}]`);
  });
};

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
