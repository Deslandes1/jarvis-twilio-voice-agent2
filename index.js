import express from 'express';
import expressWs from 'express-ws';
import twilio from 'twilio';
import OpenAI from 'openai';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
expressWs(app);
const { VoiceResponse, AccessToken } = twilio.twiml;
const openai = new OpenAI({ apiKey: process.env.GROQ_API_KEY }); // Use your free Groq key

// 1. Token Endpoint for Browser Client
app.post('/token', (req, res) => {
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
});

// 2. TwiML Endpoint for Browser Call
app.post('/twiml', (req, res) => {
    const response = new VoiceResponse();
    const connect = response.connect();
    connect.conversationRelay({
        url: `wss://${process.env.DOMAIN}/ws`,
        welcomeGreeting: "Hello Judge. I am J.A.R.V.I.S. Ask me about the US or Haiti Constitution.",
    });
    res.type('text/xml');
    res.send(response.toString());
});

// 3. WebSocket (Same as before)
app.ws('/ws', (ws, req) => {
    ws.on('message', async (data) => {
        const msg = JSON.parse(data);
        if (msg.type === 'prompt' && msg.last) {
            const jarvisResponse = await getJarvisResponse(msg.voicePrompt);
            ws.send(JSON.stringify({ type: 'text', token: jarvisResponse, last: true }));
        }
    });
});

// ... (Your getJarvisResponse function here) ...

app.listen(process.env.PORT || 8080);
