const socket = require("socket.io");
const crypto = require("crypto");

const Chat = require("../models/chat");
const { validateConnection } = require("./validation");
const { socketAuth } = require("../middlewares/auth");

const getSecretRoomId = (userId, targetUserId) => {
    return crypto
        .createHash("sha256")
        .update([userId, targetUserId].sort().join("_"))
        .digest("hex");
};

const initializeSocket = (server) => {
    // Users currently inside chat
    const onlineUsers = new Map();

    const io = socket(server, {
        cors: {
            origin: [
                "http://localhost:5173",
                "https://dev-tinder.website",
                "https://www.dev-tinder.website",
            ],
            credentials: true,
        },
    });

    // Authenticate socket before connection
    io.use(socketAuth);

    io.on("connection", (socket) => {
        const userId = socket.userId.toString();

        // ---------------- JOIN CHAT ----------------

        socket.on("joinChat", async ({ targetUserId }) => {
            try {
                const isConnected = await validateConnection(
                    userId,
                    targetUserId,
                );

                if (!isConnected) {
                    socket.emit("chatError", "You are not connections");
                    return;
                }

                const roomId = getSecretRoomId(
                    userId,
                    targetUserId,
                );

                // Mark user online
                onlineUsers.set(
                    userId,
                    (onlineUsers.get(userId) || 0) + 1,
                );

                // Join room
                socket.join(roomId);
                socket.currentRoomId = roomId;

                // Tell room that this user is online

                socket.to(roomId).emit("userStatus", {
                    userId,
                    isOnline: true,
                });


                console.log("Online users:", onlineUsers);
            } catch (err) {
                console.log("Join chat error:", err);
                socket.emit("chatError", "Unable to join chat");
            }
        });

        // ---------------- CHECK STATUS ----------------

        socket.on("getUserStatus", ({ targetUserId }) => {
            const isOnline = onlineUsers.has(
                targetUserId.toString(),
            );

            socket.emit("userStatus", {
                userId: targetUserId,
                isOnline,
            });
        });

        // ---------------- SEND MESSAGE ----------------

        socket.on("sendMessage", async ({ targetUserId, message }) => {
            try {
                const isConnected = await validateConnection(
                    userId,
                    targetUserId,
                );

                if (!isConnected) {
                    socket.emit(
                        "chatError",
                        "You cannot message this user",
                    );
                    return;
                }

                const roomId = getSecretRoomId(
                    userId,
                    targetUserId,
                );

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

                // Save message
                chat.messages.push({
                    senderId: userId,
                    message,
                });

                await chat.save();

                // Send message to room
                io.to(roomId).emit("messageReceived", {
                    senderId: userId,
                    message,
                });
            } catch (err) {
                console.log("Send message error:", err);
            }
        });

        // ---------------- DISCONNECT ----------------

        socket.on("disconnect", () => {
            const count = onlineUsers.get(userId);
            if (!count) return;

            if (count <= 1) {
                onlineUsers.delete(userId);

                if (socket.currentRoomId) {
                    io.to(socket.currentRoomId).emit("leaveChat", {
                        userId,
                        isOnline: false,
                    });
                }
            } else {
                onlineUsers.set(userId, count - 1);
            }

            console.log("Online users:", onlineUsers);
        });
    });
};

module.exports = initializeSocket;
