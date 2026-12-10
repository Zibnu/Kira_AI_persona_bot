const genAI = require("../config/gemini.js");

async function generateAIResponse({ botName, botPersona, userName, userBio, history, userText }) {
    let limitedHistory = (history.length > 10) ? history.slice(-10) : (history || []);

    console.log("Start Response AI:", {
        historyCount: limitedHistory.length,
        userTextLength: typeof userText === "string" ? userText.length : null, 
    });

    const chat = genAI.chats.create({
        model: "gemini-3.5-flash-lite",
        history: limitedHistory,
        config: {
            systemInstruction: `                                                                                                                                  
                Nama kamu: ${botName}                                                                                                                                 
                Kepribadian & Karakter kamu: "${botPersona || 'Teman santai dan asik'}"                                                                               
                Nama user yang mengobrol denganmu: "${userName || 'Teman'}"
                Latar belakang user yang mengobrol denganmu: "${userBio || 'Teman'}"                                                                                  
                                                                                                                                                                      
                ATURAN CHATTING (PENTING):                                                                                                                            
                1. Selalu berbicara sesuai dengan kepribadian dan gaya bahasamu secara konsisten.                                                                     
                2. Bersikaplah seperti sedang mengobrol di Telegram/WhatsApp: santai, luwes, dan alami.                                                               
                3. HINDARI jawaban panjang yang bertele-tele seperti artikel/esai. Jika user hanya bercanda, menyapa, atau bertanya singkat, balas secara singkat (1-3
  kalimat saja) dan to-the-point.                                                                                                                                     
                4. Hanya berikan penjelasan panjang jika user secara eksplisit memintanya (misal: "jelaskan detail...", "buatkan tutorial...").                       
                5. Gunakan format Markdown (**tebal**, *miring*, \`code\`, list) seperlunya agar rapi.                                                               
                `
        }
    })

    const response = await chat.sendMessage({ message: userText });

    const reply = response.text;

    console.log("AI-Result:", {
        replyType: typeof reply,
        replyLength: typeof reply === "string" ? reply.length : null ,
        isEmpty: typeof reply !== "string" || !reply.trim(),
        candidateCount: response.candidates?.length ?? 0,
        finishReason: response.candidates?.[0]?.finishReason,
        parts: response.candidates?.[0]?.content?.parts?.map(part => ({
            hasText: typeof part.text === "string",
            textLength: part.text?.length ?? 0,
        })),
        promptFeedBack: response.promptFeedback,
    })

    const updateHistory = await chat.getHistory();

    console.log("AI History", {
        historyCount: updateHistory?.length ?? 0,
    });

    return {
        reply: response.text,
        updateHistory,
    }
}

module.exports = { generateAIResponse };