const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const NodeRSA = require("node-rsa");

const app = express();
app.use(bodyParser.json());
app.use(cors());

// Serve static files from the current directory
app.use(express.static('.'));

// Generate RSA keys
const key = new NodeRSA({ b: 512 });
key.setOptions({ encryptionScheme: "pkcs1" });

const publicKey = key.exportKey("public");
const privateKey = key.exportKey("private");

app.get("/publicKey", (req, res) => {
    res.json({ publicKey: publicKey });
});

app.post("/encrypt", (req, res) => {
    const message = req.body.message;
    const encrypted = key.encrypt(message, "base64");
    res.json({ encrypted });
});

app.post("/decrypt", (req, res) => {
    const encrypted = req.body.encrypted;
    const decrypted = key.decrypt(encrypted, "utf8");
    res.json({ decrypted });
});

app.listen(5000, () => {
    console.log("Server running on http://localhost:5000");
});
