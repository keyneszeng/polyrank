// Redis client for caching
// This is optional - only needed if you want to use Redis for caching

let redis: any = null

export async function getRedisClient() {
  if (redis) {
    return redis
  }

  if (process.env.REDIS_URL) {
    try {
      const Redis = require('ioredis')
      redis = new Redis(process.env.REDIS_URL)
      return redis
    } catch (error) {
      console.warn('Redis not available, skipping cache')
      return null
    }
  }

  return null
}

export async function getCached<T>(key: string): Promise<T | null> {
  const client = await getRedisClient()
  if (!client) return null

  try {
    const data = await client.get(key)
    return data ? JSON.parse(data) : null
  } catch (error) {
    console.error('Redis get error:', error)
    return null
  }
}

export async function setCached(key: string, value: any, ttl: number = 300): Promise<void> {
  const client = await getRedisClient()
  if (!client) return

  try {
    await client.setex(key, ttl, JSON.stringify(value))
  } catch (error) {
    console.error('Redis set error:', error)
  }
}

