require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const Redis = require('ioredis');
const cors = require('cors');
const helmet = require('helmet');
const errorHandler = require('./middlewares/errorHandler');
const logger = require('./utils/logger');
const { connectRabbitmq, consumeEvent } = require('./utils/rabbitmq');
const { rateLimit } = require('express-rate-limit');
const { RedisStore } = require('rate-limit-redis');
const searchroutes = require('./routes/searchroutes');
const { handlePostCreated, handlePostDeleted } = require('./eventHandler/searchEventHandler');

const app = express();
const PORT = process.env.PORT || 3004;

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
app.use('/api/search', sensitiveEndpointsLimiter);

//Routes (Here now we need to pass redis client to routes)
app.use('/api/search', searchroutes);

//Global ErrorHandler middleware
app.use(errorHandler);

//connecting to rabbitmq and creating post service server
async function startServer() {
    try {
        await connectRabbitmq();
        //consume the event / subscribe to the events
        await consumeEvent('post.created', handlePostCreated);
        await consumeEvent('post.deleted', handlePostDeleted);

        app.listen(PORT, () => {
            logger.info(`Search-Service running on port${PORT}`);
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