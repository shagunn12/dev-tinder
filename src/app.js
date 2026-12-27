require("dotenv").config();
const express = require("express");
const connectDB = require("./config/database");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const { userAuth } = require("./middlewares/auth");
const app = express();
const authRouter = require("./routes/auth");
const profileRouter = require("./routes/profile");
const requestsRouter = require("./routes/request");
const userRouter = require("./routes/user");
const paymentRouter = require("./routes/payment");
const initializeSocket = require("./utils/socket");
const chatRouter = require("./routes/chat");
const http = require('http');
const cors = require('cors');
require("./utils/cronjob");

const allowedOrigins = [
    "http://localhost:5173",
    "https://dev-tinder.website",
    "https://www.dev-tinder.website",
];

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());

app.use("/", authRouter);
app.use("/", profileRouter);
app.use("/", requestsRouter);
app.use("/", userRouter);
app.use("/", paymentRouter);
app.use("/", chatRouter);

app.post("/sendConnectionRequest", userAuth, async (req, res) => {
    const user = req.user;

    res.send(user.firstName + " sent the connection request");
});

const server = http.createServer(app);
initializeSocket(server);

connectDB()
    .then(() => {
        console.log("Database is succesfully established!");
        server.listen(process.env.PORT, () => {
            console.log("Server is successfully listening on port 7777");
        });
    })
    .catch((err) => {
        console.error("Database is not connected!");
    });
