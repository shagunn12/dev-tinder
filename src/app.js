const express = require("express");

const app = express();

app.use("/test", (req, res) => {
    res.send("Listening from server");
})

app.use("/dashboard", (req, res) => {
    res.send("Listening.");
})

app.listen(7777, () => {
    console.log("Server is successfully listening on port 7777")
});