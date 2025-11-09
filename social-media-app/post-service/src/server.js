require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const Redis = require('ioredis');
const cors = require('cors');
const helmet = require('helmet');
const postRoutes = require('./routes/post-routes');
const errorHandler = require('./middlewares/errorHandler');
const logger = require('./utils/logger');
const { rateLimit } = require('express-rate-limit');
const { RedisStore } = require('rate-limit-redis');
const { connectRabbitmq } = require('./utils/rabbitmq');

const app = express();
const PORT = process.env.PORT || 3002;

//Connection to DB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => { logger.info('Connected to MongoDB') })
    .catch(e => logger.error('MongoDB connection Error->', e));

const redisClient = new Redis(process.env.REDIS_URL);

//middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
    logger.info(`Received ${req.method} request to ${req.url}`);
    logger.info(`Request body ${req.body}`);
    next();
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

//Impleminting sensitiveEndpointsLimiter for createposts
app.use('/api/posts/create-post', sensitiveEndpointsLimiter);

//Routes (Here now we need to pass redis client to routes)
app.use('/api/posts', (req, res, next) => {
    req.redisClient = redisClient
    next()
}, postRoutes);

//Global ErrorHandler middleware
app.use(errorHandler);

//connecting to rabbitmq and creating post service server
async function startServer() {
    try {
        await connectRabbitmq();

        app.listen(PORT, () => {
            logger.info(`Post-Service running on port${PORT}`);
        });

    } catch (e) {
        logger.error('Failed to connect to Server in startServer', e);
        process.exit(1);
    }
}
startServer();



//unhandled rejection handler
process.on('unhandledRejection', (reason, promise) => {
    logger.error('unhandled rejection at', promise, " Reason", reason);
});
