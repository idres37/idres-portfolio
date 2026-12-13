#!/usr/bin/env node
/** Print a scrypt hash for a gallery password:  npm run gallery:hash -- "the password" */
import { randomBytes, scryptSync } from "node:crypto";

const pw = process.argv[2];
if (!pw) {
  console.error('Usage: npm run gallery:hash -- "password"');
  process.exit(1);
}
const N = 16384;
const salt = randomBytes(16).toString("hex");
const hash = scryptSync(pw.normalize("NFKC"), salt, 32, { N, r: 8, p: 1 }).toString("hex");
console.log(`scrypt$${N}$${salt}$${hash}`);
