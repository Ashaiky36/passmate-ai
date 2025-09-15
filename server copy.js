app.use(cors({ origin: "*" }));


require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
 PORT = 5000;

app.use(express.json());
app.use(cors()); // Allow frontend to communicate with this backend

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post("/ask-ai", async (req, res) => {
    try {
        const { query } = req.body;
        if (!query) {
            return res.status(400).json({ error: "Query is required" });
        }

        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const structuredPrompt = `
            You are a study assistant. Provide answers in the following structured format:
            - **Definition**: A brief explanation of the topic.
            - **Key Points**: Bullet points summarizing the main aspects.
            - **Examples**: Real-world or textbook examples.
            - **Summary**: A concise conclusion.

            Topic: ${query}
        `;

        const result = await model.generateContent(structuredPrompt);
        const responseText = result.response.text();

        res.json({ answer: responseText });
    } catch (error) {
        console.error("Error fetching AI response:", error);
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

const express = require("express");
const multer = require("multer");
const cors = require("cors");
const fs = require("fs");
const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();


app.use(cors());
app.use(express.json());

const upload = multer({ dest: "uploads/" });

app.post("/ask", upload.single("file"), async (req, res) => {
    const query = req.body.query || "";
    const file = req.file;

    if (!query && !file) {
        return res.status(400).json({ error: "No input provided." });
    }

    let content = [{ role: "user", parts: [{ text: query }] }];

    if (file) {
        const filePath = file.path;
        const fileContent = fs.readFileSync(filePath, { encoding: "base64" });
        fs.unlinkSync(filePath); // Delete file after reading

        content.push({
            role: "user",
            parts: [{ inlineData: { mimeType: "application/pdf", data: fileContent } }]
        });
    }

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-pro-vision" });
        const result = await model.generateContent({ contents: content });

        const responseText = result.response.candidates[0].content.parts[0].text || "⚠️ No response from AI.";
        res.json({ response: responseText });
    } catch (error) {
        console.error("Error processing:", error);
        res.status(500).json({ error: "Failed to process request." });
    }
});

let PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
