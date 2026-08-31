const express = require("express");
const chatRouter = express.Router();

const { userAuth } = require("../middlewares/auth");
const Chat = require("../models/chat");

chatRouter.get("/chat/:targetUserId", userAuth, async (req, res) => {
    try {
        const userId = req.user._id;
        const { targetUserId } = req.params;

        // TODO : Pagination

        const chat = await Chat.findOne({
            participants: {
                $all: [userId, targetUserId],
            },
        }).populate(
            "messages.senderId",
            "firstName lastName photoUrl",
        );

        if (!chat) {
            return res.json({
                messages: [],
            });
        }

        return res.json({
            messages: chat.messages,
        });
    } catch (err) {
        console.log(err);

        return res.status(500).json({
            message: "Something went wrong",
        });
    }
});

module.exports = chatRouter;