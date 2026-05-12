/*
  routes/webhook.js — WhatsApp Webhook Handler
  Twilio calls this every time a farmer sends a WhatsApp message.
*/

const express = require("express");
const router = express.Router();

const claudeService = require("../services/aiService");
const twilioService = require("../services/twilio");

router.post("/whatsapp", async function (req, res) {

  // --- Log everything Twilio sent (for debugging) ---
  console.log("\n📨 New WhatsApp message received!");
  console.log("From:", req.body.From);
  console.log("Body:", req.body.Body);
  console.log("NumMedia:", req.body.NumMedia);

  // --- Extract values from Twilio's POST body ---
  const fromNumber = req.body.From || "";
  const numMedia   = parseInt(req.body.NumMedia || "0");

  // Twilio sends image URL as "MediaUrl0"
  const imageUrl          = req.body.MediaUrl0 || null;
  const imageContentType  = req.body.MediaContentType0 || "image/jpeg";

  // Language preference (farmers can text "kn" or "hi" for their language)
  // Default is English
  const bodyText = (req.body.Body || "").trim().toLowerCase();
  const language = bodyText === "kn" ? "kn" : bodyText === "hi" ? "hi" : "en";
  if (numMedia === 0) console.log("Selected language:", language);

  console.log("ImageUrl:", imageUrl);
  console.log("ContentType:", imageContentType);

  // --- Respond to Twilio immediately (REQUIRED within 15 seconds) ---
  res.set("Content-Type", "text/xml");
  res.send("<Response></Response>");

  // --- Process in background after responding ---
  try {

    // CASE A: No image sent
    if (numMedia === 0 || !imageUrl) {
      console.log("No image found. Sending instructions...");
      await twilioService.sendMessage(
        fromNumber,
`🌿 *Welcome to AgroLens!*

I analyze crop diseases from photos.

📸 *How to use:*
1. Take a clear photo of your affected crop
2. Send that photo here
3. Get instant AI diagnosis in 20-30 seconds!

You can also send:
• *kn* — to get response in Kannada
• *hi* — to get response in Hindi

Send a crop photo to start! 🌾`
      );
      return;
    }

    // CASE B: Image received
    console.log("🖼️ Image received:", imageUrl);

    // Send "processing" message to farmer
    await twilioService.sendMessage(
      fromNumber,
      "🔍 Photo received! Analyzing your crop... Please wait 20-30 seconds. 🌿"
    );

    // Call Gemini Vision — pass the imageUrl and language
    // claude.js downloads the image itself using TWILIO_ACCOUNT_SID + AUTH_TOKEN
    const diagnosis = await claudeService.analyzeImage(imageUrl, language);

    // Send the diagnosis back to farmer
    const reply = `🔬 *AgroLens Diagnosis Report*
━━━━━━━━━━━━━━━━━━━━━

${diagnosis}

━━━━━━━━━━━━━━━━━━━━━
_Send another photo for a new diagnosis_ 📸
_Powered by AgroLens + Gemini Vision AI_ 🤖`;

    await twilioService.sendMessage(fromNumber, reply);
    console.log("✅ Reply sent to farmer!");

  } catch (error) {
    console.error("❌ Error:", error.message);

    await twilioService.sendMessage(
      fromNumber,
`⚠️ Sorry, something went wrong analyzing your image.

Please try again with:
• A clear, well-lit photo
• Close-up of the affected leaf or stem
• JPEG or PNG format

Try again in a moment. 🙏`
    );
  }
});

module.exports = router;