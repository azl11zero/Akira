import { generateSecret, generateURI, verifySync } from 'otplib';
import { encryptAtRest, decryptAtRest, generateBackupCodes } from './crypto';
import { prisma } from './prisma';

export interface TotpEnrollmentData {
  secret: string;
  keyUri: string;
  backupCodes: string[];
}

/**
 * Generate a new encrypted TOTP secret and backup codes for enrollment.
 */
export async function setupTotpForUser(userId: string, email: string): Promise<TotpEnrollmentData> {
  const secret = generateSecret();
  const backupCodes = generateBackupCodes();
  const keyUri = generateURI({
    issuer: 'Akira Cozer Admin',
    label: email,
    secret,
  });

  const encryptedSecret = encryptAtRest(secret);
  const encryptedBackupCodes = encryptAtRest(JSON.stringify(backupCodes));

  await prisma.twoFactor.upsert({
    where: { userId },
    create: {
      userId,
      secret: encryptedSecret,
      backupCodes: encryptedBackupCodes,
      verified: false, // Requires first code verification to activate
    },
    update: {
      secret: encryptedSecret,
      backupCodes: encryptedBackupCodes,
      verified: false,
    },
  });

  return {
    secret,
    keyUri,
    backupCodes,
  };
}

/**
 * Verify TOTP code or backup code against encrypted user record.
 */
export async function verifyUserTotp(
  userId: string,
  inputCode: string
): Promise<{ success: boolean; error?: string }> {
  const code = inputCode.trim().toUpperCase();
  const record = await prisma.twoFactor.findUnique({
    where: { userId },
  });

  if (!record) {
    return { success: false, error: 'No TOTP record found for this user.' };
  }

  const plainSecret = decryptAtRest(record.secret);
  let isValid = false;

  // 1. Try 6-digit TOTP verification
  try {
    const result = verifySync({
      token: code,
      secret: plainSecret,
    });
    isValid = !!result?.valid;
  } catch {
    isValid = false;
  }

  // 2. If invalid, try backup codes
  if (!isValid && record.backupCodes) {
    try {
      const backupJson = decryptAtRest(record.backupCodes);
      const backupCodes: string[] = JSON.parse(backupJson);
      const matchIndex = backupCodes.indexOf(code);

      if (matchIndex !== -1) {
        isValid = true;
        // Consume backup code (single-use)
        backupCodes.splice(matchIndex, 1);
        await prisma.twoFactor.update({
          where: { userId },
          data: {
            backupCodes: encryptAtRest(JSON.stringify(backupCodes)),
          },
        });
      }
    } catch {
      // Backup code parse error
    }
  }

  if (isValid) {
    // If this was first-time enrollment verification, activate it
    if (!record.verified) {
      await prisma.twoFactor.update({
        where: { userId },
        data: { verified: true },
      });
      await prisma.user.update({
        where: { id: userId },
        data: { twoFactorEnabled: true },
      });
    }
    return { success: true };
  }

  return { success: false, error: 'Invalid 2FA verification code or backup code.' };
}
