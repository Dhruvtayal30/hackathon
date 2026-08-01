const { GoogleGenAI } = require("@google/genai");
const fs = require("fs");
const path = require("path");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

exports.verifyComplaintImage = async (
  imagePath,
  complaint
) => {
  try {
    const imageBuffer = fs.readFileSync(imagePath);

    const extension = path
      .extname(imagePath)
      .toLowerCase();

    let mimeType = "image/jpeg";

    switch (extension) {
      case ".png":
        mimeType = "image/png";
        break;

      case ".webp":
        mimeType = "image/webp";
        break;

      case ".jpeg":
      case ".jpg":
        mimeType = "image/jpeg";
        break;

      default:
        mimeType = "image/jpeg";
    }

    const imagePart = {
      inlineData: {
        data: imageBuffer.toString("base64"),
        mimeType,
      },
    };

    const prompt = `
You are an expert AI that verifies civic complaints.

Your task is to determine whether the uploaded image genuinely supports the complaint description.

Complaint:
"${complaint}"

Instructions:
- Compare ONLY the complaint and the uploaded image.
- If the image clearly represents the complaint, return is_valid=true.
- If the image is unrelated, misleading, or impossible to verify, return is_valid=false.
- Confidence must be an integer between 0 and 100.
- Give a short reason (maximum 20 words).

Return ONLY valid JSON.

Example:

{
  "is_valid": true,
  "confidence": 96,
  "reason": "Image clearly shows a pothole matching the complaint."
}
`;

    const response =
      await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
              imagePart,
            ],
          },
        ],
      });

    const text = response.text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const result = JSON.parse(text);

    return {
      is_valid: Boolean(result.is_valid),
      confidence:
        Number(result.confidence) || 0,
      reason:
        result.reason ||
        "No reason provided.",
    };

  } catch (err) {

    console.error(
      "Gemini Image Verification Error:",
      err
    );

    return {
      is_valid: false,
      confidence: 0,
      reason:
        "Unable to verify uploaded image.",
    };
  }
};
