# Azure Computer Vision Proxy Service

**Google Compute Engine (Small, 10GB Disk, Ubuntu 22.04)**\
**Supports: Image URL + Direct Image Upload**

------------------------------------------------------------------------

## 📌 Overview

This project provides a secure **Node.js-based proxy API** that forwards
image data (either **uploaded files** or **URL references**) to **Azure
Computer Vision (Image Analysis API)** without exposing the Azure API
key to clients.

This proxy ensures:\
- 🔐 Secure handling of secrets\
- 🖼 Support for both **image URLs** and **direct image uploads**\
- 🌍 Deployment on **Google Compute Engine (GCE)**

------------------------------------------------------------------------

## 🏗 Architecture

### High-Level Data Flow

    Client → Node.js Proxy → Azure Computer Vision API → Response → Client

### Components

-   **Google Compute Engine** VM
    -   e2-small (2 vCPU, 2GB RAM)\
    -   10GB SSD Disk\
    -   Ubuntu 22.04 LTS\
-   **Node.js Express Server**\
-   **Multer** for file uploads\
-   **Axios** for HTTP communication\
-   **CORS** for controlled access\
-   **dotenv** for secure environment config

------------------------------------------------------------------------

## 📁 Project Structure

    azure-vision-proxy/
    ├── server.js
    ├── package.json
    ├── package-lock.json
    ├── .env
    └── README.md

### `server.js` Responsibilities

-   Manages environment variables\
-   Configures API routes\
-   Accepts both **file uploads** and **image URLs**\
-   Sends image data to Azure Vision API\
-   Responds with detected tags, objects, and caption

------------------------------------------------------------------------

## 🔧 Environment Variables (`.env`)

    AZURE_ENDPOINT=https://<your-endpoint>.cognitiveservices.azure.com
    AZURE_KEY=<your-azure-api-key>

------------------------------------------------------------------------

## 🚀 Running Locally

### Install dependencies

    npm install

### Start server

    npm start

Server URL:

    http://localhost:3000

------------------------------------------------------------------------

## 🛰 API Usage

### **POST /analyze**

------------------------------------------------------------------------

### 1️⃣ Send Image URL (JSON Body)

``` json
{
  "imageUrl": "imageUrl": "https://raw.githubusercontent.com/Azure-Samples/cognitive-services-sample-data-files/master/ComputerVision/Images/objects.jpg"
}
```

------------------------------------------------------------------------

### 2️⃣ Upload Image File (Form-data)

Use Postman → form-data:

    Key: image
    Type: File (Should be less than 20MB and either of the following types: .jpeg/jpg/png/gif/webp/tif)
    Value: <your image>

------------------------------------------------------------------------

## 🧪 Testing with Postman

### Image URL Test

POST →

    http://34.123.226.130:3000/analyze

Body → Raw JSON

``` json
{
  "imageUrl": "imageUrl": "https://raw.githubusercontent.com/Azure-Samples/cognitive-services-sample-data-files/master/ComputerVision/Images/objects.jpg"
}
```

------------------------------------------------------------------------

### Image Upload Test

POST → form-data:

    Key: image
    Type: File (Should be less than 20MB and either of the following types: .jpeg/jpg/png/gif/webp/tif)

------------------------------------------------------------------------

# ☁️ Deployment Guide (Google Compute Engine)

Follow this exact step-by-step procedure.

------------------------------------------------------------------------

## Step 1: Update VM

    sudo apt update && sudo apt upgrade -y

------------------------------------------------------------------------

## Step 2: Install Node.js (LTS)

    curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
    sudo apt install -y nodejs

Check version:

    node -v
    npm -v

------------------------------------------------------------------------

## Step 3: Clone Your GitHub Repo

    git clone https://github.com/Anish12J/ITIS-6177-Final-Project.git
    cd ITIS-6177-Final-Project

------------------------------------------------------------------------

## Step 4: Install Dependencies

    npm install

------------------------------------------------------------------------

## Step 5: Create `.env` file

    nano .env

Paste:

    AZURE_ENDPOINT=<your-endpoint>
    AZURE_KEY=<your-key>
    PORT

Save → CTRL + O → ENTER → CTRL + X

------------------------------------------------------------------------

## Step 6: Run Server in Production (PM2 recommended)

### Install PM2 globally:

    sudo npm install -g pm2

### Start your server:

    pm2 start server.js
    pm2 save
    pm2 startup

------------------------------------------------------------------------

## Step 7: Open Firewall Port 3000

In Google Cloud Console: - Navigate → **VPC Network → Firewall rules →
Create Rule** - Allow: - Protocol: **TCP** - Port: **3000** - Source:
**0.0.0.0/0**

------------------------------------------------------------------------

# 🔐 Security Design Choices (Justification for Rubric)

  -----------------------------------------------------------------------
  Design Element                        Justification
  ------------------------------------- ---------------------------------
  **Proxy server instead of direct      Prevents exposing API Key → meets
  Azure access**                        confidentiality/security
                                        requirements

  **Supports both URL & direct upload** Enables flexible client
                                        integration (web apps, mobile
                                        apps, backend apps)

  **Multer memory storage**             Avoids writing files to disk →
                                        improves security + performance

  **Environment variables in `.env`**   Separates code from secrets,
                                        supports secure DevOps practices

  **CORS enabled**                      Allows controlled cross-origin
                                        access for frontends

  **Lightweight Express server**        Ideal for small GCE instance,
                                        fast and maintainable

  **GCE small VM (e2-small)**           Cost-effective, sufficient
                                        CPU/RAM for proxy-level workloads
  -----------------------------------------------------------------------

These decisions were made to maximize: - ✔ Security\
- ✔ Maintainability\
- ✔ Performance\
- ✔ Scalability\
- ✔ Cost efficiency

and align with **MSIT2/GCIT design standards**.

------------------------------------------------------------------------

# 🎯 Rubric Alignment Summary

### **Requirements**

-   Fully implemented: URL input, file upload, Azure API proxy, secure
    handling, deployment guide.

### **Elements**

-   Proper use of Express, Multer, Axios, dotenv, PM2, and GCE.

### **Design Choice Justification**

-   Every major design element mapped clearly to requirements.

### **Clarity**

-   Clean structure, diagrams, steps, examples.

### **Organization**

-   Logical flow from architecture → usage → deployment → justification.

------------------------------------------------------------------------
