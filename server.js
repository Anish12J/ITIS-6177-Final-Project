require("dotenv").config();
const express = require("express");
const axios = require("axios");
const multer = require("multer");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Multer for file uploads
const upload = multer({ storage: multer.memoryStorage() });

const endpoint = `${process.env.AZURE_ENDPOINT}/vision/v3.2/analyze?visualFeatures=Description,Tags,Objects`;
const apiKey = process.env.AZURE_API_KEY;


app.post("/analyze", upload.single("image"), async (req, res) => {
    try {
        let response;

        // --------------------------------------------
        // CASE 1: FILE UPLOAD (req.file is present)
        // --------------------------------------------
        if (req.file) {
            console.log("File upload detected");
            response = await axios.post(endpoint, req.file.buffer, {
                headers: {
                    "Content-Type": "application/octet-stream",
                    "Ocp-Apim-Subscription-Key": apiKey
                }
            });
            return res.json(response.data);
        }

        // --------------------------------------------
        // CASE 2: URL INPUT (req.body.imageUrl)
        // --------------------------------------------
        const { imageUrl } = req.body;

        if (imageUrl) {
            console.log("Image URL detected:", imageUrl);
            response = await axios.post(
                endpoint,
                { url: imageUrl },
                {
                    headers: {
                        "Content-Type": "application/json",
                        "Ocp-Apim-Subscription-Key": apiKey
                    }
                }
            );
            return res.json(response.data);
        }

        // --------------------------------------------
        // ERROR: NO input provided
        // --------------------------------------------
        return res.status(400).json({
            error: "You must provide either a file upload (image) or a JSON { imageUrl }"
        });

    } catch (err) {
        console.error("ERROR:", err.response?.data || err.message);
        res.status(500).json(err.response?.data || { error: err.message });
    }
});

app.get("/", (req, res) => {
    res.send("Azure Vision Proxy Running — supports URL and image upload.");
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});
