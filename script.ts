let publicKey, privateKey;

// Generate RSA keys
async function generateKeys() {
    const keyPair = await window.crypto.subtle.generateKey(
        {
            name: "RSA-OAEP",
            modulusLength: 2048,
            publicExponent: new Uint8Array([1, 0, 1]),
            hash: "SHA-256"
        },
        true,
        ["encrypt", "decrypt"]
    );

    publicKey = keyPair.publicKey;
    privateKey = keyPair.privateKey;
}

generateKeys();

async function encryptMessage() {
    const message = document.getElementById("message").value;

    if (!message) {
        alert("Please type a message");
        return;
    }

    const encoder = new TextEncoder();
    const encodedMessage = encoder.encode(message);

    const encrypted = await window.crypto.subtle.encrypt(
        { name: "RSA-OAEP" },
        publicKey,
        encodedMessage
    );

    const encryptedBase64 = btoa(String.fromCharCode(...new Uint8Array(encrypted)));

    document.getElementById("encryptedText").innerText = encryptedBase64;

    return encryptedBase64;
}

// Send encrypted message to backend
async function sendMessage() {
    const encrypted = await encryptMessage();

    fetch("http://localhost:3000/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ encryptedData: encrypted })
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById("serverResponse").innerText = data.message;
    })
    .catch(err => alert("Server error: " + err));
}
