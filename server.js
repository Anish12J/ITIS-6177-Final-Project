require("dotenv").config();
const express = require("express");
const axios = require("axios");
const multer = require("multer");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// -------------------------------
// Allowed MIME types for Azure
// -------------------------------
const allowedMimeTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/gif",
    "image/bmp",
    "image/webp",
    "image/tiff"
];

// -------------------------------
// Multer configuration
// -------------------------------
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Unsupported file type — only image formats allowed"), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 20 * 1024 * 1024 // 20 MB limit per Azure Vision spec
    }
});

const endpoint = `${process.env.AZURE_ENDPOINT}/vision/v3.2/analyze?visualFeatures=Description,Tags,Objects`;
const apiKey = process.env.AZURE_API_KEY;

// -------------------------------
// Image Analysis Endpoint
// -------------------------------
app.post("/analyze", upload.single("image"), async (req, res) => {
    try {
        // CASE 1: File upload
        if (req.file) {
            console.log("File upload detected:", req.file.mimetype);

            const response = await axios.post(endpoint, req.file.buffer, {
                headers: {
                    "Content-Type": "application/octet-stream",
                    "Ocp-Apim-Subscription-Key": apiKey
                }
            });

            return res.json(response.data);
        }

        // CASE 2: URL input
        const { imageUrl } = req.body;
        if (imageUrl) {
            console.log("Image URL detected:", imageUrl);

            const response = await axios.post(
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

        return res.status(400).json({
            error: "You must provide either a file upload (image) or a JSON { imageUrl }"
        });

    } catch (err) {
        console.error("ERROR:", err.response?.data || err.message);

        if (err.message.includes("File too large")) {
            return res.status(413).json({
                error: "Image exceeds 20MB size limit"
            });
        }

        if (err.message.includes("Unsupported file type")) {
            return res.status(400).json({
                error: "Unsupported file type — Azure Vision only supports standard image formats"
            });
        }

        res.status(500).json(err.response?.data || { error: err.message });
    }
});


// Root route
app.get("/", (req, res) => {
    res.send("Azure Vision Proxy Running — supports URL and image upload.");
});


// Start server

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
