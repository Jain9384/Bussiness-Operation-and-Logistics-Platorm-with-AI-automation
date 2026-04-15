const redis = require('redis');
const logger = require('../utils/logger');

let redisClient = null;

const createRedisClient = () => {
    const url = process.env.REDIS_URL || 'redis://localhost:6379';
    const client = redis.createClient({ url });

    client.on('error', (err) => logger.error('Redis Client Error', err));
    client.on('connect', () => logger.info('Redis Client Connected'));

    return client;
};

const getRedisClient = async () => {
    if (!redisClient) {
        redisClient = createRedisClient();
        try {
            await Promise.race([
                redisClient.connect(),
                new Promise((_, reject) => setTimeout(() => reject(new Error('Redis connect timeout')), 2000))
            ]);
        } catch (error) {
            logger.warn('Redis failed to connect, using mock client.');
            redisClient = {
                get: async () => null,
                set: async () => null,
                setEx: async () => null,
                del: async () => null,
                on: () => { },
                isReady: true
            };
        }
    }
    return redisClient;
};

module.exports = {
    getRedisClient,
};
