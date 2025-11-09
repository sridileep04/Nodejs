require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const Redis = require('ioredis');
const cors = require('cors');
const helmet = require('helmet');
const mediaRoutes = require('./routes/media-routes');
const errorHandler = require('./middlewares/errorHandler');
const logger = require('./utils/logger');
const { rateLimit } = require('express-rate-limit');
const { RedisStore } = require('rate-limit-redis');
const { connectRabbitmq, consumeEvent } = require('./utils/rabbitmq');
const { handlePostDeleted } = require('./eventHandlers/mediaEventHandlers');

const app = express();
const PORT = process.env.PORT || 3003;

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
app.use('/api/media/upload', sensitiveEndpointsLimiter);

app.use('/api/media', mediaRoutes);

app.use(errorHandler);

//connecting to rabbitmq and creating post service server
async function startServer() {
    try {
        await connectRabbitmq();

        //consume all events
        await consumeEvent('post.deleted', handlePostDeleted);
        app.listen(PORT, () => {
            logger.info(`Media-Service running on port${PORT}`);
        });

    } catch (e) {
        logger.error('Failed to connect to Server in startServer', e);
        process.exit(1);
    }
}
startServer();

// app.listen(PORT, () => {
//     logger.info(`Media-Service running on port${PORT}`);
// });

// //unhandled rejection handler
// process.on('unhandledRejection', (reason, promise) => {
//     logger.error('unhandled rejection at', promise, " Reason", reason);
// });

process.on('unhandledRejection', (reason, promise) => {
    logger.error(`unhandled rejection detected. Reason: ->${reason}`);

    if (reason && reason.stack) {
        logger.error(`Error Stack Trace:->${reason.stack}`);
    }
    logger.error(`The unhandled promise was:->${promise}`);
});