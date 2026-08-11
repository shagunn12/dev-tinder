const express = require("express");
const connectDB = require("./config/database");
const app = express();
const User = require('./models/user');

app.post("/signup", async (req, res) => {
    const user = new User({
        firstName: "Kriday",
        lastName: "Gupta",
        password: "kahna@21",
        emailId: "radha@gmail.com"
    });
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
