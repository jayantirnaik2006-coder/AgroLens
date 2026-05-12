/*
  server.js — AgroLens Backend Entry Point
  =========================================
  This is where the backend starts.

  What is a "backend"?
  → A program running on a server (or your computer while testing)
    that:
    - Listens for incoming requests (like WhatsApp messages)
    - Processes them (calls Claude AI)
    - Sends back a response

  What is Express?
  → A popular Node.js framework that makes building web servers easy.
    Think of it as the "skeleton" of our backend.

  Flow:
  Twilio receives WhatsApp message from farmer
    → Twilio calls our /webhook/whatsapp URL (a POST request)
      → This server receives it
        → Passes it to routes/webhook.js for processing
*/

// ============================================================
// 1. LOAD ENVIRONMENT VARIABLES
// ============================================================
// dotenv reads the .env file and puts all values into process.env
// We load this FIRST so all other files can access the keys.
require("dotenv").config();

// ============================================================
// 2. IMPORT PACKAGES
// ============================================================
// "require" is how Node.js imports other code/libraries.

const express = require("express"); // web server framework
const webhookRoute = require("./routes/webhook"); // our WhatsApp handler

// ============================================================
// 3. CREATE THE EXPRESS APP
// ============================================================
const app = express();

// ============================================================
// 4. MIDDLEWARE
// ============================================================
// Middleware = code that runs on EVERY request before it reaches routes.
// Think of it as a "pre-processor".

// Parse URL-encoded request bodies (how Twilio sends data)
// Without this, req.body would be undefined
app.use(express.urlencoded({ extended: false }));

// Parse JSON request bodies (for future API calls if needed)
app.use(express.json());

// ============================================================
// 5. ROUTES
// ============================================================
// Routes define what happens when someone visits a specific URL.

// Health check route — visit http://localhost:3000/ to test if server is up
app.get("/", function (req, res) {
  res.send(`
    <h1>🌿 AgroLens Backend is Running!</h1>
    <p>Server is ready to receive WhatsApp messages.</p>
    <p>Webhook URL: <strong>POST /webhook/whatsapp</strong></p>
    <p>Time: ${new Date().toISOString()}</p>
  `);
});

// Mount the WhatsApp webhook route
// All requests to /webhook/* will be handled by routes/webhook.js
app.use("/webhook", webhookRoute);

// ============================================================
// 6. START THE SERVER
// ============================================================
// process.env.PORT comes from .env file
// || 3000 means "use 3000 if PORT is not set"
const PORT = process.env.PORT || 3000;

app.listen(PORT, function () {
  console.log("===========================================");
  console.log("🌿 AgroLens Backend Started!");
  console.log(`📡 Server running at: http://localhost:${PORT}`);
  console.log(`📱 Webhook URL: http://localhost:${PORT}/webhook/whatsapp`);
  console.log("===========================================");
  console.log("💡 Tip: Use ngrok to expose this to the internet:");
  console.log(`   ngrok http ${PORT}`);
  console.log("===========================================");
});