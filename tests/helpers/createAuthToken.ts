import jwt from 'jsonwebtoken';

export function createAuthToken(userId: string, role: 'USER' | 'ADMIN' | 'OWNER' = 'USER') {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET || 'change-me-access-secret', {
    expiresIn: '15m',
  });
}
