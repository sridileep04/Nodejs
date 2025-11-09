const fs = require("fs");
const zlib = require("zlib");
const crypto = require("crypto");
const { Transform } = require("stream");

// --- CORRECTED EncryptStream Class ---
// The cipher must be initialized once and .final() must only be called in _flush.
class EncryptStream extends Transform {
    constructor(key, vector) {
        super();
        this.key = key;
        this.vector = vector;
        // Initialize the cipher once
        this.cipher = crypto.createCipheriv("aes-256-cbc", this.key, this.vector);
    }

    // Process chunk data using .update()
    _transform(chunk, encoding, callback) {
        // Encrypt and push the updated chunk
        this.push(this.cipher.update(chunk));
        callback();
    }

    // Called when there is no more data to be written to the stream
    _flush(callback) {
        // Call .final() to get the remaining encrypted bytes
        this.push(this.cipher.final());
        callback();
    }
}

// ------------------------------------------------------------------
// --- PARAMETERS ---
// Note: These will be random for every run, so you MUST save and reuse them.
const key = crypto.randomBytes(32);
const vector = crypto.randomBytes(16);

console.log("--- ENCRYPTION PARAMETERS (SAVE THESE FOR DECRYPTION) ---");
console.log(`KEY (hex): ${key.toString('hex')}`);
console.log(`VECTOR (hex): ${vector.toString('hex')}`);
console.log("---------------------------------------------------------");

// --- PIPELINE SETUP ---
const readableStream = fs.createReadStream("input.txt");
const gzipStream = zlib.createGzip();
const encryptStream = new EncryptStream(key, vector);
const writableStream = fs.createWriteStream("output.txt.gz.enc");

// read -> compress -> encrypt -> write
readableStream.pipe(gzipStream).pipe(encryptStream).pipe(writableStream);

console.log("Streaming -> compressing -> writing data");

// Catch errors on the stream chain (Good practice)
writableStream.on('error', (err) => console.error('Encryption pipeline error:', err));
writableStream.on('finish', () => console.log('Encryption finished successfully.'));
