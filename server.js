

require("dotenv").config();
const express = require("express");
const multer = require("multer");
const cors = require("cors");
const fs = require("fs");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
const upload = multer({ dest: "uploads/" }); // Temporary file storage
const PORT = 5000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Gemini API Key (store in .env file)
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Upload Route with Optional File
app.post("/upload", upload.single("file"), async (req, res) => {
    const textPrompt = req.body.textPrompt || "Analyze this text."; // Default prompt if none provided

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        let contents = [{ role: "user", parts: [{ text: textPrompt }] }]; // Default content with text prompt

        if (req.file) {
            // Read file and convert to Base64
            const fileBuffer = fs.readFileSync(req.file.path);
            const base64Data = fileBuffer.toString("base64");

            // Add file data to contents
            contents.push({
                role: "user",
                parts: [{ inlineData: { mimeType: req.file.mimetype, data: base64Data } }]
            });

            // Clean up uploaded file
            fs.unlinkSync(req.file.path);
        }

        // Send to Gemini API
        const response = await model.generateContent({ contents });
        const geminiResponse = response.response.candidates[0].content.parts[0].text;

        console.log(geminiResponse);
        res.json({ message: "Processed successfully", geminiResponse });

    } catch (error) {
        console.error("Error processing request:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});


// Start Server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

