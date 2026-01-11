import { createClient } from "redis";

const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
});

redisClient.on("error", (err) => console.log("Redis Client Error", err));
redisClient.on("connect", () => console.log("Redis Client Connected"));

export const initRedis = async () => {
  if (process.env.REDIS_ENABLED === "true") {
    await redisClient.connect();
  }
};

export const getFromCache = async (key: string): Promise<string | null> => {
  if (process.env.REDIS_ENABLED !== "true") return null;
  try {
    const result = await redisClient.get(key);
    return result ? String(result) : null;
  } catch (error) {
    console.error("Redis get error:", error);
    return null;
  }
};

export const setInCache = async (
  key: string,
  value: string,
  expirySeconds: number = 300
): Promise<void> => {
  if (process.env.REDIS_ENABLED !== "true") return;
  try {
    await redisClient.setEx(key, expirySeconds, value);
  } catch (error) {
    console.error("Redis set error:", error);
  }
};

export const deleteFromCache = async (pattern: string): Promise<void> => {
  if (process.env.REDIS_ENABLED !== "true") return;
  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(keys);
    }
  } catch (error) {
    console.error("Redis delete error:", error);
  }
};
