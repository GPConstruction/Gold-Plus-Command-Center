// Locks a new version of the Command Center. No password, lock code or secret is needed.
// Usage: node publish.mjs <public index.html> <unlocked index.html from the private source repository> <output file>
import { webcrypto } from 'node:crypto';
import fs from 'node:fs';
const S = webcrypto.subtle, [live, src, out] = process.argv.slice(2);
let page = fs.readFileSync(live, 'utf8');
const pub = page.match(/PUB="([^"]+)"/)[1];
const rsa = await S.importKey('spki', Buffer.from(pub, 'base64'), { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']);
const raw = webcrypto.getRandomValues(new Uint8Array(32)), iv = webcrypto.getRandomValues(new Uint8Array(12));
const key = await S.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
const app = Buffer.concat([iv, Buffer.from(await S.encrypt({ name: 'AES-GCM', iv }, key, fs.readFileSync(src)))]).toString('base64');
const box = Buffer.from(await S.encrypt({ name: 'RSA-OAEP' }, rsa, raw)).toString('base64');
page = page.replace(/BOX="[^"]*"/, () => `BOX="${box}"`).replace(/APP="[^"]*"/, () => `APP="${app}"`);
fs.writeFileSync(out, page);
console.log('Locked file written:', out);
