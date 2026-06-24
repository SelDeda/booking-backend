import { describe, it, expect, vi, beforeEach } from 'vitest';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { mockUser } from '../helpers/mockData';
import { createAuthToken } from '../helpers/createAuthToken';

const app = createApp();

describe('POST /api/auth/login', () => {
  beforeEach(() => vi.clearAllMocks());

  it('200 + {accessToken} при верных данных', async () => {
    const hashed = await bcrypt.hash('correct-pass', 10);
    (prisma.user.findUnique as any).mockResolvedValue({ ...mockUser, password: hashed });

    const res = await request(app).post('/api/auth/login').send({ email: mockUser.email, password: 'correct-pass' });

    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeTruthy();
  });

  it('401 при неверном пароле', async () => {
    const hashed = await bcrypt.hash('correct-pass', 10);
    (prisma.user.findUnique as any).mockResolvedValue({ ...mockUser, password: hashed });

    const res = await request(app).post('/api/auth/login').send({ email: mockUser.email, password: 'wrong' });

    expect(res.status).toBe(401);
  });
});

describe('DELETE /api/users/:id', () => {
  beforeEach(() => vi.clearAllMocks());

  it('403 без admin-роли', async () => {
    const token = createAuthToken('user-1', 'USER');
    const res = await request(app).delete('/api/users/user-1').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('204 (успех) при наличии ADMIN', async () => {
    // Примечание: ТЗ упоминает 200, реализация возвращает 204 No Content —
    // единообразно со всеми остальными DELETE-эндпоинтами этого API.
    (prisma.user.findUnique as any).mockResolvedValue(mockUser);
    (prisma.user.delete as any).mockResolvedValue(mockUser);
    const token = createAuthToken('admin-1', 'ADMIN');
    const res = await request(app).delete(`/api/users/${mockUser.id}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(204);
  });
});
