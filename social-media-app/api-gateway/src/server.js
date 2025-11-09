require('dotenv').config();
const express = require('express');
const Redis = require('ioredis');
const cors = require('cors');
const helmet = require('helmet');
const { RedisStore } = require('rate-limit-redis');
const { rateLimit } = require('express-rate-limit');
const logger = require('../utils/logger');
const proxy = require('express-http-proxy');
const errorHandler = require("../middleware/errorHandler");
const { validateToken } = require('../middleware/authmiddleware');


const app = express();
const PORT = process.env.PORT || 3000;

const redisClient = new Redis(process.env.REDIS_URL);

app.use(helmet());
app.use(cors());
app.use(express.json());




//IP based rate limiting
const ratelimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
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

app.use(ratelimit);

app.use((req, res, next) => {
    logger.info(`Received ${req.method} request to ${req.url}`);
    logger.info(`Request body ${req.body}`);
    next();
});

//proxy
//api Gateway -> /v1/auth/reqister -> 3000
//identity -> /api/auth/register ->3001
//localhost:3000/v1/auth/register --> localhost:3001/api/auth/register

const proxyOptions = {
    proxyReqPathResolver: (req) => {
        return req.originalUrl.replace(/^\/v1/, "/api")
    },
    proxyErrorHandler: (err, res, next) => {
        logger.error(`Proxy error:${err.message},Error -->${err}`);
        res.status(500).json({
            message: `Internal Server Error`, error: err.message
        });
    }
}

//Setting up proxy for identity-service
app.use('/v1/auth', proxy(process.env.IDENTITY_SERVICE_URL, {
    ...proxyOptions,
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
        proxyReqOpts.headers["Content-Type"] = "application/json";
        return proxyReqOpts;
    },
    userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
        logger.info(`Response Received from Identity Service:${proxyRes.statusCode}`);
        return proxyResData;
    }
}));

//Setting up proxy for post-service
app.use('/v1/posts', validateToken, proxy(process.env.POST_SERVICE_URL, {
    ...proxyOptions,
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
        proxyReqOpts.headers["Content-Type"] = "application/json";
        proxyReqOpts.headers["x-user-id"] = srcReq.user.userId;
        // logger.info("gatewayservice-->", srcReq.user.userId);
        // logger.info("gateway proxyReqOpts-->", proxyReqOpts);
        return proxyReqOpts;
    },
    userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
        logger.info(`Response Received from Post Service:${proxyRes.statusCode}`);
        return proxyResData;
    }
}));

app.use('/v1/media', validateToken, proxy(process.env.MEDIA_SERVICE_URL, {
    ...proxyOptions,
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
        proxyReqOpts.headers["x-user-id"] = srcReq.user.userId;
        if (!srcReq.headers['content-type'].startsWith('multipart/form-data')) {
            proxyReqOpts.headers["Content-Type"] = "application/json";
        }
        return proxyReqOpts;
    },
    userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
        logger.info(`Response Received from Post Service:${proxyRes.statusCode}`);
        return proxyResData;
    },
    parseReqBody: false
}));

//Setting up proxy for Search-service
app.use('/v1/search', validateToken, proxy(process.env.SEARCH_SERVICE_URL, {
    ...proxyOptions,
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
        proxyReqOpts.headers["Content-Type"] = "application/json";
        proxyReqOpts.headers["x-user-id"] = srcReq.user.userId;
        return proxyReqOpts;
    },
    userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
        logger.info(`Response Received from Search Service:${proxyRes.statusCode}`);
        return proxyResData;
    }
}));

app.use(errorHandler);

app.listen(PORT, () => {
    logger.info(`API Gateway is listening on PORT :${PORT}`);
    logger.info(`Identity Service is listening on ${process.env.IDENTITY_SERVICE_URL}`);
    logger.info(`Post Service is listening on ${process.env.POST_SERVICE_URL}`);
    logger.info(`Media Service is listening on ${process.env.MEDIA_SERVICE_URL}`);
    logger.info(`Search Service is listening on ${process.env.SEARCH_SERVICE_URL}`);
    logger.info(`Redis URL ${process.env.REDIS_URL}`);
});
