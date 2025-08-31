import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const url = process.env.GEMINI_API_URL + "?key=" + process.env.GEMINI_API_KEY;

async function callGemini() {
    try {
        const response = await axios.post(url, {
            contents: [
                {
                    parts: [
                        { text: "Hello Gemini! Can you introduce yourself?" }
                    ]
                }
            ]
        });
        console.log("Response:", JSON.stringify(response.data, null, 2));
    } catch (err) {
        console.error("Error calling Gemini API:", err.response?.data || err.message);
    }
}

callGemini();
