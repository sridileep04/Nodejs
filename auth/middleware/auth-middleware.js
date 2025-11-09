const jwt = require('jsonwebtoken');

const authmiddleware = (req, res, next) => {
    const authheader = req.headers["authorization"];
    const token = authheader && authheader.split(" ")[1];
    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Access denied, Token not provided.'
        });
    }

    //Decode this token
    try {
        const decodedtokeninfo = jwt.verify(token, process.env.JWT_SECRET_KEY);
        console.log(decodedtokeninfo);
        req.userInfo = decodedtokeninfo;
        next();

    } catch (error) {
        // Log the specific error to see the cause
        console.error("JWT Verification Error:", error.message);

        // Customize the message based on the error type
        let errorMessage = "Access denied.";
        if (error.name === "TokenExpiredError") {
            errorMessage = "Access denied, Token has expired.";
        } else if (error.name === "JsonWebTokenError") {
            errorMessage = "Access denied, Invalid token.";
        }


        return res.status(500).json({
            success: false,
            message: "Access denied in middleware catch block",
            specificmessage: errorMessage,
        })
    }
}

module.exports = authmiddleware;