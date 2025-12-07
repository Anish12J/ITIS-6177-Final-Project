import express from "express";
import axios from "axios";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
app.use(express.json({ limit: "10mb" }));
app.use(cors());

const AZURE_ENDPOINT = process.env.AZURE_ENDPOINT;
const AZURE_API_KEY = process.env.AZURE_API_KEY;
const AZURE_ANALYZE_PATH =
  process.env.AZURE_ANALYZE_PATH || "/vision/v3.2/analyze?visualFeatures=Description,Tags,Objects";

app.post("/analyze", async (req, res) => {
  try {
    const { imageUrl, imageBase64 } = req.body;

    if (!imageUrl && !imageBase64) {
      return res.status(400).json({ error: "Provide imageUrl OR imageBase64" });
    }

    const url = `${AZURE_ENDPOINT}${AZURE_ANALYZE_PATH}`;

    let azureResponse;

    if (imageUrl) {
      // URL-based input
      azureResponse = await axios.post(
        url,
        { url: imageUrl },
        {
          headers: {
            "Ocp-Apim-Subscription-Key": AZURE_API_KEY,
            "Content-Type": "application/json",
          },
        }
      );
    } else {
      // Base64 image input
      const buffer = Buffer.from(imageBase64, "base64");

      azureResponse = await axios.post(url, buffer, {
        headers: {
          "Ocp-Apim-Subscription-Key": AZURE_API_KEY,
          "Content-Type": "application/octet-stream",
        },
      });
    }

    return res.json(azureResponse.data);
  } catch (error) {
    console.error("ERROR:", error.response?.data || error.message);
    return res
      .status(error.response?.status || 500)
      .json(error.response?.data || { error: "Unknown error" });
  }
});

app.listen(process.env.PORT, () => {
  console.log(`Proxy server running on port ${process.env.PORT}`);
});
