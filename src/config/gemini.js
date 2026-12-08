const { GoogleGenAI } = require("@google/genai");
require("dotenv").config();

const accountId = process.env.CF_ACCOUNT_ID;
const gatewayId = process.env.CF_GATEWAY_ID;
const cfToken = process.env.CF_AIG_TOKEN;

const gatewayBaseUrl = `https://gateway.ai.cloudflare.com/v1/${accountId}/${gatewayId}/google-ai-studio`;

const genAI = new GoogleGenAI({ 
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
            baseUrl: gatewayBaseUrl,
            headers: {
                "cf-aig-authorization": `Bearer ${cfToken}`,
            }
        }
    });

module.exports = genAI;