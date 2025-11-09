
const generateToken = require('../utils/generateToken');
const logger = require('../utils/logger');
const User = require('../models/User');
const { validateRegistration, validateLogin } = require('../utils/validation');
const RefreshToken = require('../models/refresh-token');

//User Registration
const registerUser = async (req, res) => {
    logger.info('registerUser function -->')

    try {

        //validate the schema
        const { error } = validateRegistration(req.body);
        if (error) {
            logger.warn(`Validation error in registerUser ,${error}`);
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }
        const { email, password, username } = req.body;
        let user = await User.findOne({ $or: [{ email }, { username }] });
        if (user) {
            logger.warn("User exists", user);
            return res.status(400).json({
                success: false,
                message: "User exists",
            });
        }
        user = new User({ username, email, password });
        await user.save();
        logger.warn("User saved successfully", user);

        const { accessToken, refreshToken } = await generateToken(user);

        res.status(201).json({
            success: true,
            message: "User Registered Successfully",
            accessToken,
            refreshToken
        });

    } catch (error) {
        logger.error("Error in registerUser", error);
        res.status(500).json({
            success: false,
            message: 'Internal server Error'
        });
    }

}

//Geting all the User details
const getUser = async (req, res) => {
    logger.info('getUser function -->')
    try {
        const users = await User.find({});
        res.status(200).json({
            status: 'success',
            results: users.length,
            data: {
                users,
            },
        });

    } catch (error) {
        logger.error("Error In GetUser", error);
        res.status(500).json({
            success: false,
            message: 'Internal server Error'
        });
    }
}

//Login user
const loginUser = async (req, res) => {
    logger.info("loginUser function-->");
    try {
        const { error } = validateLogin(req.body);
        if (error) {
            logger.warn(`Validation error in loginUser ,${error}`);
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            logger.warn("email not exists login");
            return res.status(400).json({
                success: false,
                message: 'email not exists'
            });
        }
        //checking valid password or not
        const isValidPassword = await user.comparePassword(password);
        if (!isValidPassword) {
            logger.warn("Invalid password in login");
            return res.status(400).json({
                success: false,
                message: 'Invalid password'
            });
        }
        const { accessToken, refreshToken } = await generateToken(user);
        res.status(200).json({
            accessToken,
            refreshToken,
            userId: user._id
        })
    } catch (error) {
        logger.error("Error in loginUser", error);
        res.status(500).json({
            success: false,
            message: 'Internal server Error'
        });
    }
};

//RefreshToken
const refreshTokenUser = async (req, res) => {
    logger.info("refreshTokenUser function -->");
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            logger.warn("refreshToken missing ");
            res.status(400).json({
                success: false,
                message: "refreshToken missing"
            });
        }
        const storedToken = await RefreshToken.findOne({ token: refreshToken });
        if (!storedToken || storedToken.expiresAt < new Date()) {
            logger.warn("Invalid or expired refresh Token");
            return res.status(401).json({
                success: false,
                message: "Invalid or expired refreshToken"
            });
        }

        const user = await User.findById(storedToken.user);
        if (!user) {
            logger.warn("User not found in refreshTokenUser ");
            res.status(401).json({
                success: false,
                message: "User not found "
            });
        }
        const { accessToken: newAccessToken, refreshToken: newRefreshToken } = await generateToken(user);

        //Delete old refreshToken
        await RefreshToken.deleteOne({ _id: storedToken._id });
        res.json({
            accessToken: newAccessToken,
            refreshToken: newRefreshToken
        });

    } catch (error) {
        logger.error("Error in refreshToken", error);
        res.status(500).json({
            success: false,
            message: 'Internal server Error'
        });
    }

}

//logout
const logoutUser = async (req, res) => {
    logger.info("logoutUser function -->");
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            logger.warn("refreshToken missing ");
            res.status(400).json({
                success: false,
                message: "refreshToken missing"
            });
        }
        await RefreshToken.deleteOne({ token: refreshToken });
        logger.info("RefreshToken deleted for logout");
        res.json({
            success: true,
            message: "loggedout successfully"
        });

    } catch (error) {
        logger.error("Error in logoutUser", error);
        res.status(500).json({
            success: false,
            message: 'Internal server Error'
        });
    }
}



module.exports = { registerUser, getUser, loginUser, refreshTokenUser, logoutUser };