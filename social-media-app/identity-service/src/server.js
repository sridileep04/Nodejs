require('dotenv').config();
const mongoose = require('mongoose');
const logger = require('./utils/logger');
const express = require('express');
const app = express();
const helmet = require('helmet');
const cors = require('cors');
const redis = require('ioredis');
const { RateLimiterRedis } = require('rate-limiter-flexible');
const { rateLimit } = require('express-rate-limit');
const { RedisStore } = require('rate-limit-redis');
const routes = require('./routes/identity-service');
const errorHandler = require('./middleware/errorHandler');

const PORT = process.env.PORT || 3001;

//Connection to DB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => { logger.info('Connected to MongoDB') })
    .catch(e => logger.error('MongoDB connection Error->', e));

const redisClient = new redis(process.env.REDIS_URL);

//middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
    logger.info(`Received ${req.method} request to ${req.url}`);
    logger.info(`Request body ${req.body}`);
    next();
});

//DDOS(Distributed Denial of Service) Protection
const ratelimiter = new RateLimiterRedis({
    storeClient: redisClient,
    keyPrefix: 'middleware',
    points: 10,
    duration: 3
});

app.use((req, res, next) => {
    ratelimiter.consume(req.ip)
        .then(() => next())
        .catch(() => {
            logger.warn(`Rate Limit exceeded for ip :${req.ip}`);
            res.status(429).json({
                success: false,
                message: "Too many requests"
            });
        });
});

//IP based rate limiting for sensitive endpoints
const sensitiveEndpointsLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        logger.warn(`Sensitive endpoint rate limit exceeded for IP:${req.ip}`);
        res.status(429).json({
            success: false,
            message: "Too many requests"
        });
    },
    store: new RedisStore({
        sendCommand: (...args) => redisClient.call(...args),
    })
});

//Applying the sensitiveEndpointslimiter to endpoints or routes
app.use('/api/auth/register', sensitiveEndpointsLimiter,);

//Routes
app.use('/api/auth', routes);

//Global Error Handler
app.use(errorHandler);

app.listen(PORT, () => {
    logger.info(`Identity Service running on port${PORT}`);
});

//unhandled rejection handler
process.on('unhandledRejection', (reason, promise) => {
    logger.error('unhandled rejection at', promise, " Reason", reason);
});
