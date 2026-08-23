const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Types.ObjectId,
            ref: "User",
            required: true
        },
        paymentId: {
            type: String,
        },
        orderId: {
            type: String,
            required: true,
        },
        receipt: {
            type: String,
            required: true,
        },
        amount: {
            type: Number,
            required: true,
        },
        currency: {
            type: String,
            required: true,
            default: "INR",
        },
        method: {
            type: String, // card, upi, netbanking, wallet, etc.
        },
        status: {
            type: String,
            enum: ["created", "authorized", "captured", "refunded", "failed"],
            default: "created",
            required: true
        },
        notes: {
            firstName: { type: String },
            emailId: { type: String },
            lastName: { type: String },
            membershipType: { type: String },
        },
    },
    { timestamps: true },
);

module.exports = mongoose.model("Payment", paymentSchema);
