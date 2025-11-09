const logger = require('../utils/logger');

const authenticateRequest = (req, res, next) => {
    const userId = req.headers['x-user-id'];
    //logger.info("authmiddleware in search service printing request headers -->", req.headers);
    if (!userId) {
        logger.warn("Access Attempted without user ID");
        return res.status(401).json({
            success: false,
            message: "Authentication required. Please login to continue"
        });
    }
    req.user = { userId };
    next();
}

module.exports = { authenticateRequest };