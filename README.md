# J.A.R.V.I.S. Voice AI Agent

A real-time, interactive voice AI agent built for the Twilio Voice AI Hackathon. J.A.R.V.I.S. answers live phone calls, holds natural conversations, handles interruptions, and answers questions about world constitutions.

## Live Demo
Call this Twilio number to talk to J.A.R.V.I.S:
[Insert your Twilio Phone Number Here]

## Features
- Real-Time Voice Conversation: Uses Twilio Conversation Relay.
- Interruption Handling (Barge-In).
- Custom AI Brain: Connects to OpenAI for intelligent responses.
- Constitution Knowledge Base.

## Architecture
1. Caller dials the Twilio number.
2. Twilio triggers the `/voice` webhook.
3. The server responds with TwiML containing `<Connect><ConversationRelay>`.
4. Twilio opens a WebSocket connection to our server (`/ws`).
5. Caller speech is transcribed and sent to our server.
6. Our server sends the text to the LLM (OpenAI).
7. The response is sent back to Twilio to be spoken.

## Setup Instructions
1. Clone this repository.
2. Run `npm install`.
3. Create a `.env` file with your `OPENAI_API_KEY` and `DOMAIN`.
4. Run `npm start`.
5. Use `ngrok http 8080` to expose your server.
6. Set your Twilio number's webhook to `https://your-ngrok-url/voice`.

## Contact
Name: Gesner Deslandes
Role: Software Developer
Phone: (509)-47385663
Email: deslandes78@gmail.com
Website: https://deslandes1.github.io/Let-s-Play-with-Jarvis/

## License
MIT
