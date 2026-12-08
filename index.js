const express = require("express");
const bot = require("./src/bot/bot.js");
const webhook = require("./src/routes/webhookRoute.js");
const genAi = require("./src/config/gemini.js")
require("dotenv").config();
const app = express();

app.use(express.json());
app.use(webhook);

app.get("/", (req, res) => {
    res.send("Server Bot AI is Runing");
})

const PORT = process.env.PORT;

    app.listen(PORT, async () => {
        console.log(`Server Is Runing on ${PORT}`);

        try {
            const ipInfoRes = await fetch("https://ipinfo.io/json");
            const ipInfo = await ipInfoRes.json();
            console.log("Default Outbound IP Info:", {
                ip: ipInfo.ip,
                country: ipInfo.country,
                region: ipInfo.region,
                city: ipInfo.city,
                org: ipInfo.org,
            });

            const ipv4Res = await fetch("https://api4.ipify.org?format=json");
            const ipv4 = await ipv4Res.json();
            console.log("Outbound IPv4:", ipv4.ip);

            const testResponse = await genAi.models.generateContent({
                model: "gemini-3.5-flash-lite",
                contents: "Apakah Presiden indonesia saat ini terlalu dongo untuk menjadi presiden?",
            })

            console.log(`Response: ${testResponse.text}`)
        } catch (error) {
            console.error("Failed check IP Server", error.message);
        }

        if(process.env.WEBHOOK_URL) {
            const fullWebhookUrl = `${process.env.WEBHOOK_URL}/telegram-webhook`;
            try {
                await bot.api.setWebhook(fullWebhookUrl);
                console.log(`Webhook telegram di daftarkan ke ${fullWebhookUrl}`);
            } catch (webhookErr) {
                console.error("Gagal Mendaftarkan webhook ke telegram", webhookErr.message);
            }
        }
    });
