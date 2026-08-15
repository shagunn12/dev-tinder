const express = require('express');
const { userAuth } = require('../middlewares/auth');
const requestRouter = express.Router();
const User = require("../models/user");
const ConnectionRequest = require('../models/connectionRequest');

requestRouter.post("/connection/request/send/:status/:toUserId", userAuth, async (req, res) => {
    try {
        const user = req.user;
        const fromUserId = req.user._id;
        const status = req.params.status;
        const toUserId = req.params.toUserId;

        const toUser = await User.findById(toUserId);
        if (!toUser) {
            return res.json({
                message: "User not found",
            })
        }

        // if (fromUserId.equals(toUserId)) {
        //     return res.json({ message: "Cannot send request to oneself" });
        // }

        const allowedStatuses = ["ignored", "interested"];
        if (!allowedStatuses.includes(status)) {
            return res.json({ message: "Incorrect status entered : " + status });
        }

        const isExistingConnectionRequest = await ConnectionRequest.findOne({
            $or: [
                { fromUserId, toUserId },
                { fromUserId: toUserId, toUserId: fromUserId }
            ]
        })
        if (isExistingConnectionRequest) {
            return res.status(400).json({
                message: "Connection Already Exists",
            })
        }

        const connectionRequest = new ConnectionRequest({
            toUserId,
            fromUserId,
            status
        })

        const data = await connectionRequest.save();

        res.json({
            message: `${user.firstName} sent ` + status + ` request to ${toUser.firstName}`,
            data
        });
    }
    catch (err) {
        res.status(400).send("ERROR: " + err.message);
    }
})

module.exports = requestRouter;