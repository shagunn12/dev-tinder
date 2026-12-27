const express = require("express");
const { userAuth } = require("../middlewares/auth");
const requestRouter = express.Router();
const User = require("../models/user");
const ConnectionRequest = require("../models/connectionRequest");
const sendEmail = require("../utils/sendEmail");

requestRouter.post(
    "/connection/request/send/:toUserId/:status",
    userAuth,
    async (req, res) => {
        try {
            const user = req.user;
            const fromUserId = user._id;
            const status = req.params.status;
            const toUserId = req.params.toUserId;

            const toUser = await User.findById(toUserId);
            if (!toUser) {
                return res.json({
                    message: "User not found",
                });
            }

            // if (fromUserId.equals(toUserId)) {
            //     return res.json({ message: "Cannot send request to oneself" });
            // }

            const allowedStatus = ["ignored", "interested"];
            if (!allowedStatus.includes(status)) {
                return res.json({ message: "Incorrect status entered : " + status });
            }

            const isExistingConnectionRequest = await ConnectionRequest.findOne({
                $or: [
                    { fromUserId, toUserId },
                    { fromUserId: toUserId, toUserId: fromUserId },
                ],
            });
            if (isExistingConnectionRequest) {
                return res.status(400).json({
                    message: "Connection Already Exists",
                });
            }

            const connectionRequest = new ConnectionRequest({
                toUserId,
                fromUserId,
                status,
            });

            const data = await connectionRequest.save();

            const emailRes = await sendEmail.run("A new friend request from " + user.firstName,
                `${user.firstName} sent ` +
                status +
                ` request to ${toUser.firstName}`,
                toUser.emailId);

            res.json({
                message:
                    `${user.firstName} sent ` +
                    status +
                    ` request to ${toUser.firstName}`,
                data,
            });
        } catch (err) {
            res.status(400).send("ERROR: " + err.message);
        }
    },
);

requestRouter.post(
    "/connection/request/review/:requestId/:status",
    userAuth,
    async (req, res) => {
        try {
            const user = req.user;
            const { status, requestId } = req.params;

            const allowedStatus = ["accepted", "rejected"];
            if (!allowedStatus.includes(status)) {
                return res.status(400).json({ message: "Invalid status entered!" });
            }

            const connectionRequest = await ConnectionRequest.findOne({
                _id: requestId,
                toUserId: user._id,
                status: "interested",
            });
            if (!connectionRequest) {
                return res
                    .status(404)
                    .json({ message: "Connection request is not found!" });
            }

            connectionRequest.status = status;

            const data = await connectionRequest.save();

            res.json({
                message: `Connection request is ` + status, data
            });
        } catch (err) {
            res.status(400).send("ERROR: " + err.message);
        }
    },
);

module.exports = requestRouter;
