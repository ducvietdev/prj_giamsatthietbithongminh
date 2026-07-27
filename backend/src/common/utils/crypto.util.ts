import { randomBytes, createHash } from 'crypto';

export function generateApiKey(): string {
  return randomBytes(24).toString('hex');
}

export function hashApiKey(apiKey: string): string {
  return createHash('sha256').update(apiKey).digest('hex');
}
