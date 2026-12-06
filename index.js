import express from 'express';
import expressWs from 'express-ws';
import twilio from 'twilio';
import OpenAI from 'openai';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
expressWs(app);
const { VoiceResponse } = twilio.twiml;
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// 1. Twilio Webhook: Returns TwiML to start Conversation Relay
app.post('/voice', (req, res) => {
    const response = new VoiceResponse();
    const connect = response.connect();
    
    // Conversation Relay configuration
    connect.conversationRelay({
        url: `wss://${process.env.DOMAIN}/ws`,
        welcomeGreeting: "Hello. I am J.A.R.V.I.S. How may I assist you with your constitutional questions today?",
        voice: "Google.en-US-Chirp3-HD-Aoede", 
        transcriptionProvider: "Deepgram",
        speechModel: "nova-3-general"
    });
    
    res.type('text/xml');
    res.send(response.toString());
});

// 2. WebSocket: Handles the live conversation loop
app.ws('/ws', (ws, req) => {
    ws.on('message', async (data) => {
        const msg = JSON.parse(data);
        
        // When Twilio sends the final transcribed prompt from the caller
        if (msg.type === 'prompt' && msg.last) {
            const userText = msg.voicePrompt;
            console.log("Caller said:", userText);

            // --- J.A.R.V.I.S. BRAIN INTEGRATION ---
            const jarvisResponse = await getJarvisResponse(userText);
            
            // Send the text back to Twilio to be spoken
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
            model: "gpt-4o-mini",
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
        return "I encountered a system error. Please try again.";
    }
}

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Jarvis Voice Server running on port ${PORT}`));
