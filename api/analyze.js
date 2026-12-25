
export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method not allowed" });
    }

    try {
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                error: "Gemini API key is missing."
            });
        }

        const { title, company, message } = req.body || {};

        if (
            typeof title !== "string" ||
            typeof company !== "string" ||
            typeof message !== "string" ||
            !title.trim() ||
            !company.trim() ||
            !message.trim()
        ) {
            return res.status(400).json({
                error: "Please fill in all job details."
            });
        }

        if (
            title.length > 150 ||
            company.length > 150 ||
            message.length > 5000
        ) {
            return res.status(400).json({
                error: "Input is too long."
            });
        }

        const prompt = `
You are a job fraud detection assistant.

Analyze this recruitment offer.

Job title: ${title.trim()}
Company: ${company.trim()}
Recruitment message: ${message.trim()}

Return your answer in this format:

Risk Level: Low, Medium, or High
Warning Signs:
- List suspicious signs in simple language.
Explanation: Give a short explanation.

Consider payment requests, unrealistic promises,
suspicious contact details and requests for sensitive
information. Do not declare a company fraudulent
without evidence.
`;

        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": apiKey
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: prompt }]
                    }]
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("Gemini API error:", data);
            return res.status(502).json({
                error: "Gemini request failed. Check server logs."
            });
        }

        const aiText = data.candidates?.[0]?.content?.parts
            ?.map(part => part.text || "")
            .join("\n");

        if (!aiText) {
            return res.status(502).json({
                error: "Gemini returned an empty response."
            });
        }

        return res.status(200).json({ text: aiText });

    } catch (error) {
        console.error("Analysis error:", error);

        return res.status(500).json({
            error: "Server error. Please try again."
        });
    }
}
