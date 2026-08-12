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

app.get("/userById", async (req, res) => {
    res.send(await User.findById("6a7acbcedd11bd46d0cabf8f"));
})

app.post("/signup", async (req, res) => {
    const user = new User(req.body);
    console.log("User created!");
    try {
        await user.save();
        res.send("User data added successfully");
    }
    catch (err) {
        res.status(400).send(err.message);
    }
})

app.delete("/user", async (req, res) => {
    try {
        res.send(await User.findByIdAndDelete("6a7ae817da45a52d3b1d0ce3"));
    }
    catch (err) {
        res.send.status(404)("something went wrong!");
    }
});

app.patch("/user/:id", async (req, res) => {
    try {
        const data = req.body;
        const userId = req.params?.id;

        const ALLOWED_UPDATES = ["password", "gender", "about", "skills"];

        const isUpdateAllowed = Object.keys(data).every((k) => ALLOWED_UPDATES.includes(k));

        if (!isUpdateAllowed) {
            res.status(400).send("Update not allowed!");
        }

        const user = await User.findOneAndUpdate(
            { _id: userId },
            data,
            {
                returnDocument: "before",
                runValidators: true
            },
        );
        console.log(user);
        res.send("User updated successfully!");
    }
    catch (err) {
        res.status(400).send("something went wrong " + err.message);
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
