const express = require('express');
const paymentRouter = express.Router();
const { userAuth } = require("../middlewares/auth");
const razorpayInstance = require("../utils/razorpay");
const Payment = require("../models/payment");
const membershipAmount = require("../utils/constants");
const { validateWebhookSignature } = require('razorpay/dist/utils/razorpay-utils');
const User = require("../models/user");

paymentRouter.post("/payment/create", userAuth, async (req, res) => {
    try {
        const { firstName, lastName, emailId, _id } = req.user;
        const { membershipType } = req.body;

        const order = await razorpayInstance.orders.create({
            amount: membershipAmount[membershipType] * 100,
            currency: "INR",
            receipt: "receipt#1",
            partial_payment: false,
            notes: {
                firstName,
                lastName,
                emailId,
                membershipType: membershipType,
            }
        });

        const payment = new Payment({
            userId: _id,
            orderId: order.id,
            amount: order.amount,
            receipt: order.receipt,
            currency: order.currency,
            notes: order.notes,
            status: order.status
        });

        const savedPayment = await payment.save();
        res.json({ ...savedPayment.toJSON(), keyId: process.env.RAZORPAY_KEY_ID });
    }
    catch (err) {

        console.log("RAZORPAY ERROR:", err);
        res.status(500).json({
            message: err.message,
            error: err.error
        });
    }
});

paymentRouter.post("/payment/webhook", async (req, res) => {
    try {
        const webhookBody = req.body;
        const webhookSignature = req.get("X-Razorpay-Signature");
        const isWebhookValid = validateWebhookSignature(JSON.stringify(webhookBody), webhookSignature, process.env.RAZORPAY_WEBHOOK_SECRET);

        if (!isWebhookValid) {
            return res.status(400).json({ message: "Webhook Signature is not valid" })
        }

        const paymentDetails = req.body.payload.payment.entity;
        const payment = await Payment.findOne({ orderId: paymentDetails.order_id })
        payment.status = paymentDetails.status;
        await payment.save();

        const user = await User.findOne({ _id: payment.userId });
        user.membershipType = payment.notes.membershipType;
        user.isPremium = true;
        await user.save();

        return res.status(200).json({ message: "Webhook processed successfully" });
    }

    catch (err) {
        return res.status(500).json({ message: err.message })
    }

});

paymentRouter.get("/premium/verify", userAuth, async (req, res) => {
    const user = req.user.toJSON();

    if (user.isPremium) {
        return res.json({ ...user });
    }
    return res.json({ ...user });
})

module.exports = paymentRouter;