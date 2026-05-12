const axios = require("axios");
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Gemini setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ============================================================
// ANALYZE IMAGE
// ============================================================
async function analyzeImage(imageUrl, language = "en") {

  try {

    console.log("⬇️ Downloading image from Twilio...");

    // Download image from Twilio
    const imageResponse = await axios.get(imageUrl, {
      responseType: "arraybuffer",
      auth: {
        username: process.env.TWILIO_ACCOUNT_SID,
        password: process.env.TWILIO_AUTH_TOKEN,
      },
    });

    console.log("✅ Image downloaded");

    // Convert image to Base64
    const imageBase64 = Buffer.from(
      imageResponse.data
    ).toString("base64");

    console.log("🤖 Sending image to Gemini AI...");

    // Gemini model
    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash"
    });

    // Language handling
    let languageName = "English";

    if (language === "kn") {
      languageName = "Kannada";
    }

    if (language === "hi") {
      languageName = "Hindi";
    }

    // Prompt
    const prompt = `
You are AgroLens AI 🌿

Analyze the crop image carefully.

Return:
1. Disease Name
2. Confidence %
3. Treatment
4. Prevention

Reply in ${languageName}.

If crop is healthy, clearly say:
"The crop appears healthy."
`;

    // Send image + prompt
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: imageBase64,
          mimeType: "image/jpeg",
        },
      },
    ]);

    const response = await result.response;
    const text = response.text();

    console.log("✅ Gemini analysis complete");

    return text;

  } catch (error) {

    console.error("Gemini AI Error:", error.message);

    return `
⚠️ Unable to analyze crop image.

Possible reasons:
• Blurry image
• Unsupported image
• Gemini API issue

Please try again with a clearer photo.
`;
  }
}

module.exports = {
  analyzeImage,
};