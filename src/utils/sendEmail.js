const run = async (subject, body, toAddress) => {
    const apiKey = process.env.RESEND_API_KEY;
    const fromAddress = process.env.RESEND_FROM_EMAIL;

    if (!apiKey) {
        throw new Error("RESEND_API_KEY is not configured");
    }
    if (!fromAddress) {
        throw new Error("RESEND_FROM_EMAIL is not configured");
    }
    if (!toAddress) {
        throw new Error("Email recipient is required");
    }

    const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            from: fromAddress,
            to: [toAddress],
            subject,
            html: body,
        }),
    });

    const result = await response.json();
    if (!response.ok) {
        throw new Error(`Resend email failed (${response.status}): ${result.message || JSON.stringify(result)}`);
    }

    console.log("Email sent successfully:", result.id);
    return result;
};

module.exports = { run };
