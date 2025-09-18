// Utilities for client-side PIN-based encryption/decryption using Web Crypto
// - Key derivation: PBKDF2(SHA-256, pin, salt, 150000 iters)
// - Cipher: AES-GCM

export type EncBundle = {
  ciphertext: Uint8Array
  iv: Uint8Array
  salt: Uint8Array
}

function textEncoder() {
  return new TextEncoder()
}
function textDecoder() {
  return new TextDecoder()
}

export async function deriveKeyFromPin(pin: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = textEncoder().encode(pin)
  const baseKey = await crypto.subtle.importKey("raw", enc, { name: "PBKDF2" }, false, ["deriveKey", "deriveBits"]) 
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 150000, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  )
}

export async function encryptText(pin: string, plain: string): Promise<EncBundle> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await deriveKeyFromPin(pin, salt)
  const data = textEncoder().encode(plain)
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data))
  return { ciphertext, iv, salt }
}

export async function decryptText(pin: string, bundle: EncBundle): Promise<string> {
  const key = await deriveKeyFromPin(pin, bundle.salt)
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bundle.iv }, key, bundle.ciphertext)
  return textDecoder().decode(new Uint8Array(plain))
}

// PIN verification helper: generate a stable hash to store in DB based on derived bits
export async function hashPin(pin: string, salt: Uint8Array): Promise<string> {
  const key = await deriveKeyFromPin(pin, salt)
  const raw = await crypto.subtle.exportKey("raw", key)
  const digest = await crypto.subtle.digest("SHA-256", raw)
  return bufToHex(new Uint8Array(digest))
}

export async function verifyPin(pin: string, salt: Uint8Array, pinHashHex: string): Promise<boolean> {
  const h = await hashPin(pin, salt)
  return timingSafeEqualHex(h, pinHashHex)
}

export function bufToHex(buf: Uint8Array): string {
  return Array.from(buf)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

export function hexToBuf(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2)
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16)
  return out
}

// Postgres bytea comes as string "\\x<hex>"; these helpers convert between formats
export function fromByteaHex(bytea: string | null | undefined): Uint8Array {
  if (!bytea) return new Uint8Array()
  const hex = bytea.startsWith("\\x") ? bytea.slice(2) : bytea
  return hexToBuf(hex)
}

export function toByteaHex(buf: Uint8Array): string {
  return "\\x" + bufToHex(buf)
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let out = 0
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return out === 0
}
