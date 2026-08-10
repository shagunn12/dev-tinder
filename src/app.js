const express = require("express");
const { userAuth, adminAuth } = require("./middlewares/auth");

const app = express();

app.use("/user", userAuth);

app.get("/user",
    (req, res, next) => {
        res.send("User server");
    }
);

app.get("/user",
    (req, res, next) => {
        res.send("User server");
    }
);

app.get("/admin", adminAuth,
    (req, res, next) => {
        res.send("Admin server");
    }
);



app.listen(7777, () => {
    console.log("Server is successfully listening on port 7777");
});