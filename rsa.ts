

<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>RSA-OAEP Demo (Client)</title>
  <style>
    body { font-family: Arial; max-width: 800px; margin: 2rem; }
    textarea { width: 100%; }
    pre { background:#f5f5f5; padding:8px; }
  </style>
</head>
<body>
  <h1>RSA-OAEP Demo (Client)</h1>

  <p>
    Generate a keypair, export the <b>public key (PEM)</b> and paste it to the server (or use it to encrypt).
    Then encrypt a message with the public key.
  </p>

  <button id="gen">Generate Keypair (2048)</button>
  <h3>Public key (PEM)</h3>
  <textarea id="pubpem" rows="6" readonly></textarea>
  <h3>Private key (PEM) — keep secret</h3>
  <textarea id="privpem" rows="6" readonly></textarea>

  <h3>Encrypt message with public key</h3>
  <textarea id="message" rows="4">Hello from browser</textarea><br/>
  <button id="encrypt">Encrypt</button>

  <h4>Ciphertext (base64)</h4>
  <textarea id="cipher" rows="4" readonly></textarea>

  <script>
  // Helpers to convert ArrayBuffer to base64 / PEM
  function ab2b64(buf){
    const bytes = new Uint8Array(buf);
    let binary = '';
    for (let i=0;i<bytes.byteLength;i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  }
  function b64toAB(b64){
    const bin = atob(b64);
    const len = bin.length;
    const buf = new Uint8Array(len);
    for (let i=0;i<len;i++) buf[i] = bin.charCodeAt(i);
    return buf.buffer;
  }
  function derToPem(derB64, type){
    const wrapped = derB64.match(/.{1,64}/g).join('\n');
    return `-----BEGIN ${type}-----\n${wrapped}\n-----END ${type}-----\n`;
  }

  let keyPair = null;

  // Generate RSA-OAEP keypair (2048, SHA-256)
  document.getElementById('gen').addEventListener('click', async ()=>{
    keyPair = await window.crypto.subtle.generateKey(
      { name: "RSA-OAEP", modulusLength: 2048, publicExponent: new Uint8Array([1,0,1]), hash: "SHA-256" },
      true, // extractable (so we can export)
      ["encrypt","decrypt"]
    );
    // export public (SPKI) and private (PKCS8)
    const pub = await window.crypto.subtle.exportKey("spki", keyPair.publicKey);
    const priv = await window.crypto.subtle.exportKey("pkcs8", keyPair.privateKey);
    const pub64 = ab2b64(pub);
    const priv64 = ab2b64(priv);
    document.getElementById('pubpem').value = derToPem(pub64, "PUBLIC KEY");
    document.getElementById('privpem').value = derToPem(priv64, "PRIVATE KEY");
    alert("Keypair generated. Public PEM shown. DO NOT share private PEM publicly.");
  });

  // Encrypt given message using exported public key (works with browser-keypair or PEM)
  document.getElementById('encrypt').addEventListener('click', async ()=>{
    const message = document.getElementById('message').value;
    let publicKey;
    // if user generated keys in this page, use them; otherwise user can paste a PEM into the pubpem field
    const pem = document.getElementById('pubpem').value.trim();
    if (!pem){
      alert("No public key present. Generate or paste a public PEM into the Public key area.");
      return;
    }

    // parse PEM -> ArrayBuffer
    const b64 = pem.replace(/-----(BEGIN|END) PUBLIC KEY-----/g,"").replace(/\s+/g,"");
    const der = b64toAB(b64);
    publicKey = await window.crypto.subtle.importKey(
      "spki", der,
      { name: "RSA-OAEP", hash: "SHA-256" },
      false, ["encrypt"]
    );

    const enc = new TextEncoder().encode(message);
    const cipherBuf = await window.crypto.subtle.encrypt({name:"RSA-OAEP"}, publicKey, enc);
    const cipherB64 = ab2b64(cipherBuf);
    document.getElementById('cipher').value = cipherB64;

    // You can now send cipherB64 to the server (e.g., via fetch POST)
    // Example:
    // fetch('/decrypt', {method:'POST', body: JSON.stringify({cipher: cipherB64})})
  });
  </script>
</body>
</html>
