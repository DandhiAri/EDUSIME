// ./config/redis.ts
import { createClient } from "redis";

const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
  socket: {
    reconnectStrategy: (retries) => {
        if(retries > 10) {
            return new Error("Gagal terhubung ke Redis setelah 10 percobaab")
        }
        return Math.min(retries * 100, 3000)
    }
  }
});

redisClient.on("error", (err) => {
  console.error("Redis Client Error:", err);
});

redisClient.on("connect", () => {
  console.log("Terhubung ke Redis");
});

export async function connectRedis(): Promise<void> {
  if (!redisClient.isOpen) {
    await redisClient.connect();
  }
}

export default redisClient;