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
const cors = require('cors');
require("./utils/cronjob");

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());

app.use("/", authRouter);
app.use("/", profileRouter);
app.use("/", requestsRouter);
app.use("/", userRouter);
app.use("/", paymentRouter)

app.post("/sendConnectionRequest", userAuth, async (req, res) => {
    const user = req.user;

    res.send(user.firstName + " sent the connection request");
});

connectDB()
    .then(() => {
        console.log("Database is succesfully established!");
        app.listen(process.env.PORT, () => {
            console.log("Server is successfully listening on port 7777");
        });
    })
    .catch((err) => {
        console.error("Database is not connected!");
    });
