const express = require("express");
const connectDB = require("./config/database");
const User = require("./models/user");
const { validateSignUpData } = require("./utils/validation");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const { userAuth } = require("./middlewares/auth");
const user = require("./models/user");

const app = express();

app.use(express.json());
app.use(cookieParser());

app.post("/signup", async (req, res) => {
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
            age,
            password: passwordHash,
        });
        await user.save();
        res.send("User data added successfully");
    }
    catch (err) {
        res.status(400).send(err.message);
    }
});

app.post("/login", async (req, res) => {
    const { emailId, password } = req.body;
    try {

        const user = await User.findOne({ emailId: emailId });
        if (!user) {
            throw new Error("Invalid credentials");
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (isPasswordValid) {
            const token = jwt.sign({ _id: user._id }, "Shagun@1221", { expiresIn: "1d" });
            res.cookie("token", token);
            res.send("Logged in successfully");
        }
        else {
            throw new Error("Invalid credentials");
        }
    }
    catch (err) {
        res.status(400).send("ERROR : " + err.message);
    }
});

app.get("/profile", userAuth, async (req, res) => {
    try {
        const user = req.user;
        res.send(user);
    }
    catch (err) {
        res.status(400).send("ERROR : " + err.message);
    };
});

app.post("/sendConnectionRequest", userAuth, async (req, res) => {
    const user = req.user;

    res.send(user.firstName + " sent the connection request");
});

connectDB()
    .then(() => {
        console.log("Database is succesfully established!");
        app.listen(7777, () => {
            console.log("Server is successfully listening on port 7777");
        });
    })
    .catch((err) => {
        console.error("Database is not connected!");
    });
