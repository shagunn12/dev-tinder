const userAuth = (req, res, next) => {
    console.log("User auth getting checked!");
    const token = "xyz";
    const isUserAuthorizer = token === "xyz";
    if (!isUserAuthorizer) {
        res.status(401).send("Denied User");
    }
    else {
        next();
    }
}

const adminAuth = (req, res, next) => {
    console.log("Admin auth getting checked!");
    const token = "xyz";
    const isUserAuthorizer = token === "xyz";
    if (!isUserAuthorizer) {
        res.status(401).send("Denied Admin");
    }
    else {
        next();
    }
}

module.exports = {
    userAuth, adminAuth,
}