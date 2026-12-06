import express from 'express';
import expressWs from 'express-ws';
import twilio from 'twilio';
import OpenAI from 'openai';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
expressWs(app);
const { VoiceResponse, AccessToken } = twilio.twiml;

// Point to Groq instead of OpenAI
const openai = new OpenAI({ 
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: "https://api.groq.com/openai/v1"
});

// 1. Token Endpoint for Browser Client (The Judge's Browser)
app.post('/token', (req, res) => {
    try {
        const token = new AccessToken(
            process.env.TWILIO_ACCOUNT_SID,
            process.env.TWILIO_API_KEY,
            process.env.TWILIO_API_SECRET,
            { identity: 'judge' }
        );
        const grant = new AccessToken.VoiceGrant({
            outgoingApplicationSid: process.env.TWILIO_TWIML_APP_SID,
        });
        token.addGrant(grant);
        res.json({ token: token.toJwt() });
    } catch (error) {
        console.error("Token Error:", error);
        res.status(500).json({ error: "Failed to generate token" });
    }
});

// 2. TwiML Endpoint for Browser Call
app.post('/twiml', (req, res) => {
    const response = new VoiceResponse();
    const connect = response.connect();
    connect.conversationRelay({
        url: `wss://${process.env.DOMAIN}/ws`,
        welcomeGreeting: "Hello Judge. I am J.A.R.V.I.S. Ask me about the US or Haiti Constitution.",
        voice: "Google.en-US-Chirp3-HD-Aoede",
        transcriptionProvider: "Deepgram",
        speechModel: "nova-3-general"
    });
    res.type('text/xml');
    res.send(response.toString());
});

// 3. WebSocket (The Brain)
app.ws('/ws', (ws, req) => {
    ws.on('message', async (data) => {
        const msg = JSON.parse(data);
        if (msg.type === 'prompt' && msg.last) {
            const userText = msg.voicePrompt;
            console.log("Caller said:", userText);
            
            const jarvisResponse = await getJarvisResponse(userText);
            
            ws.send(JSON.stringify({ 
                type: 'text', 
                token: jarvisResponse, 
                last: true 
            }));
        }
    });
});

// --- JARVIS BRAIN FUNCTION ---
async function getJarvisResponse(userText) {
    try {
        const completion = await openai.chat.completions.create({
            model: "openai/gpt-oss-20b", 
            messages: [
                { 
                    role: "system", 
                    content: "You are J.A.R.V.I.S., a highly intelligent AI assistant built by Gesner Deslandes. You answer questions about world constitutions, specifically the US and Haiti constitutions. Be concise, polite, and helpful." 
                },
                { role: "user", content: userText }
            ],
            max_tokens: 150
        });
        return completion.choices[0].message.content;
    } catch (error) {
        console.error("Brain Error:", error);
        return "I encountered a system error. Please check my API key.";
    }
}

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Jarvis Voice Server running on port ${PORT}`));
