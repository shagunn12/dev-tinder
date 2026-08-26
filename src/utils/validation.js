const validator = require("validator");
const bcrypt = require("bcrypt");
const ConnectionRequest = require("../models/connectionRequest");

const validateSignUpData = (req) => {
    const { firstName, lastName, emailId, password } = req.body;

    if (!firstName || !lastName) {
        throw new Error("Name field is not valid");
    }
    if (!validator.isEmail(emailId)) {
        throw new Error("Email is not valid");
    }
    if (!validator.isStrongPassword(password)) {
        throw new Error("Enter a strong password");
    }
};

const validateProfileEditData = (req) => {
    const allowedEditFields = [
        "firstName",
        "lastName",
        "about",
        "skills",
        "age",
        "gender",
        "photoUrl",
    ];

    const isUpdateAllowed = Object.keys(req.body).every((key) =>
        allowedEditFields.includes(key),
    );

    if (!isUpdateAllowed) {
        throw new Error("Invalid Edit Request!");
    }

    return isUpdateAllowed;
};

const validateEditPasswordData = async (req) => {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
        throw new Error("Invalid Fields");
    }

    const isPasswordValid = await bcrypt.compare(
        oldPassword,
        req.user.password
    );

    if (!isPasswordValid) {
        throw new Error("Incorrect old password");
    }

    const isStrongPassword = validator.isStrongPassword(newPassword);

    if (!isStrongPassword) {
        throw new Error("Enter a strong password");
    }

    return isStrongPassword;
};

const validateConnection = async (userId, targetUserId) => {
    const connection = await ConnectionRequest.findOne({
        status: "accepted",
        $or: [
            {
                fromUserId: userId,
                toUserId: targetUserId,
            },
            {
                fromUserId: targetUserId,
                toUserId: userId,
            },
        ],
    });

    return !!connection;
};

module.exports = {
    validateSignUpData,
    validateProfileEditData,
    validateEditPasswordData,
    validateConnection
};
