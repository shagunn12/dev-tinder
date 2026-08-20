const express = require("express");
const profileRouter = express.Router();
const { userAuth } = require("../middlewares/auth");
const {
    validateProfileEditData,
    validateEditPasswordData,
} = require("../utils/validation");
const bcrypt = require("bcrypt");

profileRouter.get("/profile/view", userAuth, async (req, res) => {
    try {
        const user = req.user;
        res.send(user);
    } catch (err) {
        res.status(401).send("ERROR : " + err.message);
    }
});

profileRouter.patch("/profile/edit", userAuth, async (req, res) => {
    try {
        if (!validateProfileEditData(req)) {
            throw new Error("Invalid edit request");
        }

        const user = req.user;

        Object.keys(req.body).forEach((key) => (user[key] = req.body[key]));

        await user.save();

        res.json({
            message: `${user.firstName}, your profile has been updated successfully!`,
            data: user,
        });
    } catch (err) {
        res.status(401).send("ERROR : " + err.message);
    }
});

profileRouter.patch("/profile/password", userAuth, async (req, res) => {
    try {
        await validateEditPasswordData(req);

        const user = req.user;

        const newPasswordHash = await bcrypt.hash(req.body.newPassword, 10);
        user.password = newPasswordHash;

        await user.save();
        res.send(`${user.firstName}, your password has been updated successfully!`);
    } catch (err) {
        res.status(401).send("ERROR : " + err.message);
    }
});

module.exports = profileRouter;
