const socket = require("socket.io");
const crypto = require("crypto");
const Chat = require("../models/chat");
const { validateConnection } = require("./validation");

const getSecretRoomId = (userId, targetUserId) => {
    return crypto
        .createHash("sha256")
        .update([userId, targetUserId].sort().join("_"))
        .digest("hex");
};

const initializeSocket = (server) => {
    const io = socket(server, {
        cors: {
            origin: "http://localhost:5173",
            credentials: true,
        },
    });

    io.on("connection", (socket) => {
        // Join chat room
        socket.on("joinChat", async ({ firstName, userId, targetUserId }) => {
            try {
                const isConnected = await validateConnection(userId, targetUserId);

                if (!isConnected) {
                    socket.emit("chatError", "You are not connections");
                    return;
                }

                const roomId = getSecretRoomId(userId, targetUserId);

                socket.join(roomId);
            } catch (err) {
                console.log("Join chat error:", err);
                socket.emit("chatError", "Unable to join chat");
            }
        });

        // Send message
        socket.on(
            "sendMessage",
            async ({
                firstName,
                lastName,
                userId,
                targetUserId,
                message,
            }) => {
                try {
                    const isConnected = await validateConnection(
                        userId,
                        targetUserId,
                    );

                    if (!isConnected) {
                        socket.emit("chatError", "You cannot message this user");
                        return;
                    }

                    const roomId = getSecretRoomId(userId, targetUserId);

                    let chat = await Chat.findOne({
                        participants: {
                            $all: [userId, targetUserId],
                        },
                    });

                    if (!chat) {
                        chat = new Chat({
                            participants: [userId, targetUserId],
                            messages: [],
                        });
                    }

                    // Save message to DB
                    chat.messages.push({
                        senderId: userId,
                        message,
                    });

                    await chat.save();

                    // Send real-time message
                    io.to(roomId).emit("messageReceived", {
                        senderId: userId,
                        firstName,
                        lastName,
                        message,
                    });
                } catch (err) {
                    console.log("Send message error:", err);
                }
            },
        );

        socket.on("disconnect", () => { });
    });
};

module.exports = initializeSocket;