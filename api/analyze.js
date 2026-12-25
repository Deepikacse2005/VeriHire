
export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({
            error: "Method not allowed"
        });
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
You are an expert AI job fraud detection assistant.

Analyze the recruitment offer carefully.

Job title: ${title.trim()}
Company: ${company.trim()}
Recruitment message: ${message.trim()}

IMPORTANT RISK ASSESSMENT RULES:

1. HIGH RISK:
- Any demand for registration fees, processing fees,
  interview fees, security deposits or payment to obtain a job.
- Guaranteed job offers without a proper selection process.
- Immediate selection without an interview combined
  with payment demands or unrealistic promises.
- Requests for urgent money transfers to secure employment.
- Strong evidence of identity theft or financial fraud.

2. MEDIUM RISK:
- Suspicious or incomplete company information.
- Unusual recruitment communication.
- Unrealistic salary claims without clear evidence.
- Missing interview or verification details without
  other strong fraud indicators.

3. LOW RISK:
- No significant suspicious indicators.
- Clear recruitment details and a reasonable hiring process.
- Do not assume a job is genuine just because warning signs
  are not present.

A request for upfront recruitment payment must normally
result in HIGH RISK.

Do not lower the risk to Medium when a clear upfront
job-related payment demand is present.

Return your answer in exactly this format:

Risk Level: Low, Medium, or High

Warning Signs:
- List each warning sign in simple language.
- If no warning signs are found, write No major warning signs found.

Explanation:
Give a short explanation of the risk assessment.

Do not invent facts or declare a company fraudulent
without sufficient evidence.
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

        return res.status(200).json({
            text: aiText
        });

    } catch (error) {
        console.error("Analysis error:", error);

        return res.status(500).json({
            error: "Server error. Please try again."
        });
    }
}
