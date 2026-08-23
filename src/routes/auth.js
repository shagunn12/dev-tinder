const express = require('express');
const authRouter = express.Router();
const User = require("../models/user");
const bcrypt = require("bcrypt");
const { validateSignUpData } = require("../utils/validation");

authRouter.post("/signup", async (req, res) => {
    const { firstName, lastName, emailId, password, age } = req.body;
    try {
        // Validation of the data
        validateSignUpData(req);

        // Encrypt the password
        const passwordHash = await bcrypt.hash(password, 10);

        // Save into DB
        const user = new User({
            firstName,
            lastName,
            emailId,
            photoUrl: req.body?.photoUrl,
            gender: req.body?.gender,
            about: req.body?.about,
            age,
            password: passwordHash,
        });
        await user.save();

        const token = await user.getJWT();
        res.cookie("token", token);
        res.json({
            msg: "Signed up successfully",
            data: user
        });
    }
    catch (err) {
        res.status(400).send(err.message);
    }
});

authRouter.post("/login", async (req, res) => {
    try {
        const { emailId, password } = req.body;

        const user = await User.findOne({ emailId: emailId });
        if (!user) {
            throw new Error("Invalid credentials");
        }

        const isPasswordValid = await user.validatePassword(password);

        if (isPasswordValid) {
            const token = await user.getJWT();
            res.cookie("token", token);
            res.status(200).json({
                message: "Logged in successfully!",
                data: user
            })
        }
        else {
            throw new Error("Invalid credentials");
        }
    }
    catch (err) {
        res.status(400).send("ERROR : " + err.message);
    }
});

authRouter.post("/logout", async (req, res) => {
    res.cookie("token", null, {
        expires: new Date(Date.now()),
    });
    res.send("Logout Successfully");
})

module.exports = authRouter;