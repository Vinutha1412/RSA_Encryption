let PUBLIC_KEY = "";

// Get Public Key from server
fetch("http://localhost:5000/publicKey")
    .then(res => res.json())
    .then(data => {
        PUBLIC_KEY = data.publicKey;
        console.log("Public Key Loaded");
    });

function encryptMessage() {
    let message = document.getElementById("message").value;

    fetch("http://localhost:5000/encrypt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message })
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById("encrypted").value = data.encrypted;
    });
}

function decryptMessage() {
    let encrypted = document.getElementById("encrypted").value;

    fetch("http://localhost:5000/decrypt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ encrypted })
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById("decrypted").value = data.decrypted;
    });
}
