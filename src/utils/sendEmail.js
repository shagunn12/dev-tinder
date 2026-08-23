const { SendEmailCommand } = require("@aws-sdk/client-ses");
const { sesClient } = require("./sesClient");

const createSendEmailCommand = (toAddress, fromAddress, subject, body) => {
    return new SendEmailCommand({
        Destination: {
            ToAddresses: [toAddress],
        },

        Message: {
            Body: {
                Html: {
                    Charset: "UTF-8",
                    Data: `<h1>${body}</h1>`,
                },

                Text: {
                    Charset: "UTF-8",
                    Data: "This is text format email",
                },
            },

            Subject: {
                Charset: "UTF-8",
                Data: subject,
            },
        },

        Source: fromAddress,
    });
};

const run = async (subject, body) => {
    const sendEmailCommand = createSendEmailCommand(
        "shagunn0712@gmail.com",
        "shagunn0712@gmail.com",
        subject,
        body
    );

    try {
        const response = await sesClient.send(sendEmailCommand);
        console.log("Email sent successfully:", response);
        return response;
    } catch (err) {
        console.log("Email sending failed:", err);
        throw err;
    }
};

module.exports = { run };