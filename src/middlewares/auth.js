const jwt = require("jsonwebtoken");
const User = require("../models/user");

const userAuth = async (req, res, next) => {
    try {
        const { token } = req.cookies;
        if (!token) {
            return res.status(401).send("Please Login!");
        }
        const decodedObj = jwt.verify(token, process.env.JWT_SECRET);
        const { _id } = decodedObj;

        const user = await User.findById(_id);
        if (!user) {
            throw new Error("User not found");
        }
        req.user = user;
        next();
    }
    catch (err) {
        res.status(401).send("ERROR : " + err.message);
    }
}

const socketAuth = async (socket, next) => {
    try {
        const cookieHeader = socket.handshake.headers.cookie;

        if (!cookieHeader) {
            return next(new Error("Authentication required"));
        }

        const tokenCookie = cookieHeader.split(";").find((cookie) => cookie.trim().startsWith("token="));

        if (!tokenCookie) {
            return next(new Error("Authentication required"));
        }

        const token = tokenCookie.split("=")[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded._id);

        if (!user) {
            return next(new Error("User not found"));
        }

        socket.userId = user._id;
        next();
    }
    catch (err) {
        next(new Error("Invalid or expired token"));
    }
};

module.exports = {
    userAuth,
    socketAuth
}