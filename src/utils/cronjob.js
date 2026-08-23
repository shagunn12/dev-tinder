const cron = require("node-cron");
const { subDays, startOfDay, endOfDay } = require("date-fns");
const ConnectionRequest = require("../models/connectionRequest");
const sendEmail = require("./sendEmail");

// This job will run at 8 AM in the morning everyday
cron.schedule("14 23 * * *", async () => {
    // Send emails to all people who got request on the previous day
    try {
        const yesterday = new Date();
        // const yesterday = subDays(new Date(), 1);

        const yesterdayStart = startOfDay(yesterday);
        const yesterdayEnd = endOfDay(yesterday);

        const pendingRequests = await ConnectionRequest.find({
            status: "interested",
            createdAt: {
                $gte: yesterdayStart,
                $lte: yesterdayEnd,
            },
        }).populate("fromUserId toUserId");

        const listOfEmails = [
            ...new Set(
                pendingRequests.map((req) => req.toUserId.emailId),
            ),
        ];

        for (const email of listOfEmails) {
            try {
                const req = pendingRequests.find(
                    (request) => request.toUserId.emailId === email,
                );

                const res = await sendEmail.run(
                    "You have pending connection requests on DevTinder ❤️",
                    `
            <h2>Someone is interested in connecting with you! ❤️</h2>

            <p>
              <b>${req.fromUserId.firstName}</b> sent you a connection request.
            </p>

            <p>
              Email: ${req.fromUserId.emailId}
            </p>

            <p>Log in to DevTinder to accept or reject the request.</p>

            <br>
            <p>Happy connecting! 🚀</p>
            <p><b>DevTinder</b></p>
          `,
                    email
                );

                console.log(res);
            } catch (err) {
                console.error(err);
            }
        }
    } catch (err) {
        console.error(err);
    }
});