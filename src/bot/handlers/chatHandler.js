const dbService = require("../../services/dbService.js");
const aiService = require("../../services/aiService.js");
const { markdownToTelegramHtml } = require("../../utils/telegramFormatter.js");

async function handleMainChat(ctx, user, text) {
    const userId = user.user_id;
    const requestId = ctx.update.update_id;

    console.log(`Chat: ${requestId} Handler Start`);

    await ctx.replyWithChatAction("typing");

    try {
        const persona = await dbService.getPersona(userId);
        const history = await dbService.getChatHistory(userId);

        console.log(`Chat: ${requestId} DB Load`, {
            hasPersona: Boolean(persona),
            historyCount: Array.isArray(history) ? history.length : null,
        })

        const { reply, updateHistory } = await aiService.generateAIResponse({
            botName: persona.bot_name,
            botPersona: persona.system_prompt,
            userName: user.user_name,
            userBio: user.user_bio,
            history,
            userText: text,
        });

        console.log(`Chat ${requestId} AI Response Received`, {
            replyType: typeof reply,
            replyLength: typeof reply === "string" ? reply.length : null,
            isEmpty: typeof reply !== "string" || !reply.trim(),
        })

        await dbService.saveChartHistory(userId, updateHistory);

        console.log(`Chat ${requestId} History Saved`)

        // const formattedReply = markdownToTelegramHtml(reply);
        let formattedReply = "";

        try {
            formattedReply = markdownToTelegramHtml(reply);

            console.log(`Chat: ${requestId} Formatted result`, {
                inputLength: typeof reply === "string" ? reply.length : 0,
                inputType: typeof formattedReply,
                outputLength: typeof formattedReply === "string" ? formattedReply.length : 0,
                isEmpty: typeof formattedReply !== "string" || !formattedReply.trim(),
            })
        } catch (error) {
            console.log(`Chat: ${requestId} Formatted Error`, {
                message: error.message,
                stack: error.stack,
            });
        }

        const rawReply = typeof reply === "string" || !reply.trim();

        if(!rawReply) {
            console.error(`Chat: ${requestId} Empty AI Response`);

            await ctx.reply("Maaf AI belum bisa mengirimkan response teks saat ini. silahkan kirim kan pesan kembali");
            return;
        }

        if(typeof formattedReply === "string" && formattedReply.trim()) {
            try {
                console.log(`Chat ${requestId} Sending HTML`, {
                    textLength: formattedReply.length,
                });

                await ctx.reply(formattedReply, {
                    parse_mode: "HTML",
                });

                console.log(`Chat ${requestId} HTML send success`);
                return;
            } catch (error) {
                console.error(`Chat ${requestId} HTML send Failed`, {
                    message: error.message,
                    description: error.description,
                    error_code: error.error_code,
                })
            }
        } else {
            console.warn(`Chat ${requestId} Formatted is Empty, using raw text`);
        }

        console.log(`Chat ${requestId} sending plain text`, {
            textLength: rawReply.length,
        });

        await ctx.reply(rawReply)

        console.log(`Chat: ${requestId} Plain text Success`);

    } catch (error) {
        console.error("Chat Handler ERROR", {
            message: error.message,
            description: error.description,
            stack: error.stack,
        });

        await ctx.reply("Aduh bro sorry sistem gw error pas hubungin ke AI nya sabar ya!!");
    }
}

module.exports = { handleMainChat };