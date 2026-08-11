const express = require("express");
const connectDB = require("./config/database");
const app = express();
const User = require('./models/user');

app.use(express.json());

app.get("/user", async (req, res) => {
    try {
        const user = await User.findOne({ emailId: req.body.emailId });
        res.send(user);
    }
    catch (err) {
        res.status(404).send("user not found!");
    }
});

app.get("/feed", async (req, res) => {
    try {
        const users = await User.find({});
        res.send(users);
    }
    catch (err) {
        res.status(404).send("Something went wrong!");
    }
});

app.post("/signup", async (req, res) => {
    const user = new User(req.body);
    console.log("User created!");
    try {
        await user.save();
        res.send("User data added successfully");
    }
    catch (err) {
        res.status(400).send("Invalid request!");
    }
})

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
