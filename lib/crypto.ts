import crypto from 'crypto';

const SECRET_SEED =
  process.env.ENCRYPTION_KEY ||
  process.env.AUTH_SECRET ||
  process.env.BETTER_AUTH_SECRET ||
  'akira-cozer-production-master-encryption-key-32b';

const ALGORITHM = 'aes-256-gcm';
const KEY = crypto.scryptSync(SECRET_SEED, 'akira-salt-totp-protection', 32);

/**
 * Encrypt plaintext string using AES-256-GCM.
 * Output format: iv:authTag:ciphertext (all in hex)
 */
export function encryptAtRest(plainText: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
  let encrypted = cipher.update(plainText, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');
  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

/**
 * Decrypt AES-256-GCM ciphertext.
 */
export function decryptAtRest(encryptedText: string): string {
  // If not in encrypted format (e.g. legacy plain secret), return as-is
  if (!encryptedText || !encryptedText.includes(':')) {
    return encryptedText;
  }
  const parts = encryptedText.split(':');
  if (parts.length !== 3) {
    return encryptedText;
  }
  const [ivHex, authTagHex, cipherHex] = parts;
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');
  const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
  decipher.setAuthTag(authTag);
  let decrypted = decipher.update(cipherHex, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

/**
 * Generate 10 secure 8-character backup codes.
 */
export function generateBackupCodes(): string[] {
  const codes: string[] = [];
  for (let i = 0; i < 10; i++) {
    codes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
  }
  return codes;
}
