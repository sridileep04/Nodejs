const fs = require("fs");
const zlib = require("zlib");
const crypto = require("crypto");
const { Transform } = require("stream");

// --- CORRECTED DecryptStream Class ---
// The decipher must be initialized once and .final() must only be called in _flush.
class DecryptStream extends Transform {
    constructor(key, vector) {
        super();
        this.key = key;
        this.vector = vector;
        // Initialize the decipher once
        this.decipher = crypto.createDecipheriv("aes-256-cbc", this.key, this.vector);
    }

    // Process chunk data using .update()
    _transform(chunk, encoding, callback) {
        // Decrypt and push the updated chunk
        this.push(this.decipher.update(chunk));
        callback();
    }

    // Called when there is no more data to be written to the stream
    _flush(callback) {
        // Call .final() to get the remaining decrypted bytes
        this.push(this.decipher.final());
        callback();
    }
}

// ------------------------------------------------------------------
// --- PARAMETERS ---
// These MUST be the exact key and vector from the last encryption run!
// I'm using your provided values, assuming they match the last 'output.txt.gz.enc' created.
const ENCRYPTION_KEY_HEX = "0936095d31cc67d039b666021420b8afb64cdbdc07ec4d212e1f3f600f8d8600"; // 32 bytes
const ENCRYPTION_VECTOR_HEX = "0e94c98b8c6f81635a0c6cb5273559d0"; // 16 bytes

// Recreate the Buffers from the hex strings
const key = Buffer.from(ENCRYPTION_KEY_HEX, "hex");
const vector = Buffer.from(ENCRYPTION_VECTOR_HEX, "hex");

// --- PIPELINE SETUP ---
const encryptedReadableStream = fs.createReadStream("output.txt.gz.enc");
const decryptStream = new DecryptStream(key, vector);
const gunzipStream = zlib.createGunzip();
const restoredWritableStream = fs.createWriteStream("input_restored.txt");

// Read (Encrypted) -> Decrypt -> Decompress (Gunzip) -> Write (Original)
encryptedReadableStream
    .pipe(decryptStream)
    .pipe(gunzipStream)
    .pipe(restoredWritableStream);

console.log("Streaming -> decrypting -> decompressing -> writing restored data");

// Catch errors on the stream chain (Crucial, as you saw!)
restoredWritableStream.on('error', (err) => console.error('Decryption pipeline error:', err));
restoredWritableStream.on('finish', () => console.log('Decryption finished successfully. Check input_restored.txt'));

// This is where your previous Z_DATA_ERROR was thrown, add a listener here too.
gunzipStream.on('error', (err) => {
    console.error('GUNZIP ERROR:', err.message);
    console.error('This means the data received from the DecryptStream was NOT valid Gzip format.');
    console.error('Potential issues: 1. Key/Vector mismatch. 2. Flawed Decryption logic (now fixed).');
});
