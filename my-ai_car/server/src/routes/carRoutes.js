//Define the routes for the backend 

const express = require("express")
const upload = require("../config/multer")
const fs = require("fs");

const routes = express.Router();

//Image Upload Api

routes.post("/upload", upload.single("image"), async (req, res) => {
    if (!req?.file) {
        return res.status(400).json({ error: "No Images found" })
    }
    try {

        //Read the image in base64 format 
        const imageData = fs.readFileSync(req.file.path, { encoding: "base64" })

        //Sending the image to the gemma3 model for analysis by the calling the api locally
        const ollamaResponse = await fetch("http://localhost:11434/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model: "gemma3",       // replace with exact name from `ollama list`
                prompt: `You are an expert car mechanic AI assistant. 
        The user has uploaded a photo of their car problem.
        
        Please analyze the image and provide:
        1. 🔍 What you see (describe the problem)
        2. ⚠️ Likely cause of the issue
        3. 🔧 Recommended fix or next steps
        4. 🚨 Urgency level: LOW / MEDIUM / HIGH
        
        Keep the explanation simple and friendly for non-technical users.`,
                images: [imageData],
                stream: false,
            })
        })

        if (!ollamaResponse?.ok) {
            throw new Error(`Ollama error: ${ollamaResponse.statusText}`);

        }
        const data = await ollamaResponse?.json()

        res.status(200).json({
            diagnosis: data?.response,
            success: true,
            file: {
                name: req?.file?.filename,
                url: `http://localhost:5000/uploads/car-images/${req.file.filename}`,
            }
        })

    } catch {
        res.status(500).json({ error: "Failed to analyze image. Is Ollama running?" })

    }

    res.status(200).json({ message: "File Uploaded SuccessFully", file: req.file })
})


module.exports = routes