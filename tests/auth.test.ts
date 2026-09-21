import { describe, it, expect } from 'vitest';
import { hashPassword, comparePassword, signToken, verifyToken } from '../lib/auth/session';

describe('Auth Security Module', () => {
  it('should hash password and verify match correctly', async () => {
    const raw = 'SuperSecret123';
    const hashed = await hashPassword(raw);
    expect(hashed).not.toBe(raw);

    const isMatch = await comparePassword(raw, hashed);
    expect(isMatch).toBe(true);

    const isWrongMatch = await comparePassword('WrongPassword', hashed);
    expect(isWrongMatch).toBe(false);
  });

  it('should sign JWT token and verify payload', async () => {
    const payload = { userId: 'user-123-uuid', email: 'test@university.edu' };
    const token = await signToken(payload);
    expect(typeof token).toBe('string');

    const verified = await verifyToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.userId).toBe('user-123-uuid');
    expect(verified?.email).toBe('test@university.edu');
  });

  it('should fail verification for invalid token', async () => {
    const verified = await verifyToken('invalid.jwt.token');
    expect(verified).toBeNull();
  });
});
