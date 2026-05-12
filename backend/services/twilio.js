/*
  services/twilio.js — Twilio WhatsApp Messaging Service
  ========================================================
  This file handles sending WhatsApp messages BACK to the farmer.

  WHAT IS TWILIO?
  → Twilio is a cloud communications platform.
  → It lets us send/receive SMS, WhatsApp, and voice calls
    using code (via their API).

  HOW TWILIO WHATSAPP WORKS:
  → Twilio has a "WhatsApp Business API" that lets us:
    1. RECEIVE messages: Twilio forwards farmer's messages to our webhook
    2. SEND messages: We call Twilio's API to send replies
  → For testing, Twilio provides a "Sandbox" number (+1 415 523 8886)

  SETUP:
  → Create a free Twilio account at twilio.com
  → Get Account SID and Auth Token from the dashboard
  → Activate WhatsApp Sandbox (under Messaging > Try it out > WhatsApp)
  → Farmers join the sandbox by texting a code to the Twilio number

  THIS FILE'S SINGLE JOB:
  → sendMessage(to, body) → sends a WhatsApp message using Twilio
*/

// ============================================================
// INITIALIZE TWILIO CLIENT
// ============================================================
// The Twilio SDK needs your Account SID and Auth Token.
// These come from process.env (loaded from .env file by dotenv).

const twilio = require("twilio");

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,  // Your Twilio Account SID
  process.env.TWILIO_AUTH_TOKEN    // Your Twilio Auth Token
);

// This is our Twilio WhatsApp number (from .env)
// Format: "whatsapp:+14155238886"
const FROM_NUMBER = process.env.TWILIO_WHATSAPP_NUMBER;

// ============================================================
// FUNCTION: sendMessage()
// ============================================================
// Sends a WhatsApp message to the farmer.
//
// Parameters:
//   to   - Farmer's WhatsApp number. Format: "whatsapp:+919876543210"
//   body - The message text to send (supports WhatsApp formatting)
//
// Returns: Twilio message object (has SID, status, etc.)

async function sendMessage(to, body) {

  // Log what we're about to do (great for debugging)
  console.log(`📤 Sending WhatsApp message to: ${to}`);
  console.log(`   Message length: ${body.length} characters`);

  try {
    // Call Twilio's Messages API to send the WhatsApp message
    // This is a simple API call — just 3 fields needed!
    const message = await client.messages.create({
      from: FROM_NUMBER,  // our Twilio number (must have "whatsapp:" prefix)
      to: to,             // farmer's number (has "whatsapp:" prefix from Twilio)
      body: body,         // the message text
    });

    // message.sid = unique ID for this message (useful for logs/debugging)
    console.log(`✅ Message sent! SID: ${message.sid}`);

    return message;

  } catch (error) {
    // Log the full error for debugging
    console.error("❌ Twilio error sending message:", error.message);

    // Re-throw the error so the caller (webhook.js) can handle it
    throw error;
  }
}

// Export the function so other files can use it
module.exports = { sendMessage };