const user = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

//Register controller
const registerUser = async (req, res) => {
    try {
        const { username, email, password, role } = req.body;
        const checkexistinguser = await user.findOne({ $or: [{ username }, { email }] });
        if (checkexistinguser) {
            res.status(400).json({
                success: false,
                message: "user already exists. Try loging or different username or email",
            });
        }
        //Hashing the user the pssword
        const salt = await bcrypt.genSalt(10);
        const hashedpassword = await bcrypt.hash(password, salt);

        const newlycreateduser = new user({
            username,
            email,
            password: hashedpassword,
            role: role || 'user'
        });
        await newlycreateduser.save();
        if (newlycreateduser) {
            res.status(200).json({
                success: true,
                message: 'User Registered Successfully'
            });
        } else {
            res.status(400).json({
                success: false,
                message: 'Unable to register user. Try again'
            });
        }

    } catch (e) {
        console.log("Register User Error", e);
        res.status(500).json({
            success: false,
            message: 'Some thing went wrong in Registering a user'
        })
    }
}



//Login controller
const loginuser = async (req, res) => {
    try {
        const { username, password } = req.body;
        //checking username exists
        const currentuser = await user.findOne({ username });
        if (!currentuser) {
            return res.status(400).json({
                success: false,
                message: "The username doesnt exist."
            });
        }
        //checking password
        const ispasswordmatch = await bcrypt.compare(password, currentuser.password);
        if (!ispasswordmatch) {
            return res.status(400).json({
                success: false,
                message: "The password not matched."
            });
        }

        //Creating user token
        const accesstoken = jwt.sign({
            userid: currentuser._id,
            username: currentuser.username,
            role: currentuser.role
        }, process.env.JWT_SECRET_KEY, { expiresIn: '10m', });

        res.status(200).json({
            success: true,
            message: 'Logged in successfull',
            accesstoken
        })

    } catch (e) {
        console.log("Login User Error", e);
        res.status(500).json({
            success: false,
            message: 'Some thing went wrong in logging'
        })
    }
}

const changepassword = async (req, res) => {
    try {
        const userid = req.userInfo.userid;
        const { oldpassword, newpassword } = req.body;
        const userr = await user.findById(userid);
        if (!userr) {
            return res.status(400).json({
                success: false,
                message: 'user not exists to change password'
            });
        }

        const ispasswordmatch = await bcrypt.compare(oldpassword, userr.password);
        if (!ispasswordmatch) {
            return res.status(400).json({
                success: false,
                message: 'old password is not correct.'
            });
        }

        const salt = await bcrypt.genSalt(10);
        const newhashedpassword = await bcrypt.hash(newpassword, salt);

        //update user password
        userr.password = newhashedpassword;
        await userr.save()

        res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });

    } catch (e) {
        console.log("Change password Error", e);
        res.status(500).json({
            success: false,
            message: 'Some thing went wrong in changing password'
        });
    }
}



module.exports = { registerUser, loginuser, changepassword };