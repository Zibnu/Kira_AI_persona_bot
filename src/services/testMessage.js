const genAI = require("../config/gemini.js");

const testMessage = async (req, res) => {
    try {
        const response = await genAI.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: "Oey Apakah test ini berhasil terkirim?",
        });

        console.log("Cloudflare Gemini test: Success");
        return res.status(200).json({
            success: true,
            message: response.text,
        });
    } catch (error) {
        console.error("Cloudflare Gemini ERROR", {
            message: error.message,
            status: error.status,
            name: error.name,
        });

        return res.status(500).json({
            success: false,
            message: error.message,
            status: error.message,
        })
    }
}

module.exports = {testMessage}