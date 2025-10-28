import Constants from "expo-constants";

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=" +
  Constants.expoConfig?.extra?.GEMINI_API_KEY;

export async function summarizeNote(noteText) {
  try {
    const response = await fetch(GEMINI_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `Summarize this note:\n${noteText}` }] }],
      }),
    });
    if (!response.ok) throw new Error(`Gemini API error: ${response.status}`);
    const data = await response.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "No summary";
  } catch (error) {
    console.error("AI Summary Error:", error.message);
    return "Summary unavailable";
  }
}
