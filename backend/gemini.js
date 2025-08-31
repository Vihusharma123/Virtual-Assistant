import axios from "axios";

const geminiResponse = async (command, assistantName, userName) => {
  try {
    const apiUrl = process.env.GEMINI_API_URL?.trim();
    if (!apiUrl) {
      throw new Error("GEMINI_API_URL is not set in .env");
    }

    const lowerCmd = command.toLowerCase();

    // 1. Hardcoded: Who created you?
    if (
      lowerCmd.includes("who created you") ||
      lowerCmd.includes("who made you") ||
      lowerCmd.includes("your creator") ||
      lowerCmd.includes("kisne banaya") ||
      lowerCmd.includes("kisne tumhe banaya")
    ) {
      return JSON.stringify({
        type: "general",
        userInput: command,
        response:
          "Vishali Sharma has created me for her personal use. She is in the 7th semester of her 4th year. She created me using React and other modern web technologies."
      });
    }

    // 2. Hardcoded: Who is using you now?
    if (
      lowerCmd.includes("who is using you") ||
      lowerCmd.includes("who's using you") ||
      lowerCmd.includes("tumhe kaun use kar raha") ||
      lowerCmd.includes("who uses you")
    ) {
      return JSON.stringify({
        type: "general",
        userInput: command,
        response: `${userName} is using me right now.`
      });
    }

    // 3. Remove assistant name from userInput if mentioned
    const cleanInput = command.replace(new RegExp(assistantName, "gi"), "").trim();

    // 4. Strict prompt for Gemini
    const prompt = `You are a virtual assistant named ${assistantName}.
The person using you is ${userName}, but do NOT mention their name unless explicitly asked "who is using you now" (already handled separately).
Respond ONLY with a raw JSON object, no explanations or extra text.

The JSON must strictly follow this format:
{
  "type": "general" | "google-search" | "youtube-search" | "youtube-play" | 
           "get-time" | "get-date" | "get-day" | "get-month" |
           "calculator-open" | "instagram-open" | "facebook-open" | "weather-show",
  "userInput": "<user input without assistant name>",
  "response": "<short voice-friendly reply>"
}

Examples:
If user says "open Instagram":
{ "type": "instagram-open", "userInput": "open instagram", "response": "Opening Instagram" }

If user says "search cat videos on YouTube":
{ "type": "youtube-search", "userInput": "cat videos", "response": "Searching on YouTube" }

If user says "what's the time":
{ "type": "get-time", "userInput": "what's the time", "response": "The current time is ..." }

User input: ${cleanInput}
`;

    // 5. Send to Gemini API
    const result = await axios.post(apiUrl, {
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }]
        }
      ]
    });

    // 6. Parse Gemini response safely
    let rawText = result.data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    rawText = rawText.trim();

    // Remove code block wrappers if Gemini outputs ```json ... ```
    if (rawText.startsWith("```")) {
      rawText = rawText.replace(/```json|```/g, "").trim();
    }

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (e) {
      console.error("Gemini returned non-JSON:", rawText);
      parsed = {
        type: "general",
        userInput: cleanInput,
        response: "Sorry, I couldn't understand that."
      };
    }

    return JSON.stringify(parsed);
  } catch (error) {
    console.error("Gemini API error:", error.message);
    // Fallback response if API call fails
    return JSON.stringify({
      type: "general",
      userInput: command,
      response: "Something went wrong while processing your request."
    });
  }
};

export default geminiResponse;
