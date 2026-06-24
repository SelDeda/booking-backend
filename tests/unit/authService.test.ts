import { describe, it, expect, vi, beforeEach } from 'vitest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../src/lib/prisma';
import { authService } from '../../src/services/auth.service';
import { mockUser } from '../helpers/mockData';

describe('AuthService.register', () => {
  beforeEach(() => vi.clearAllMocks());

  it('успешно регистрирует пользователя и хеширует пароль bcrypt', async () => {
    (prisma.user.findUnique as any).mockResolvedValue(null);
    (prisma.user.create as any).mockImplementation(async ({ data }: any) => ({
      ...mockUser,
      ...data,
      id: 'new-user',
    }));

    const result = await authService.register({ email: 'new@test.com', password: 'secret123', name: 'New' });

    expect(result.accessToken).toBeTruthy();
    expect(result.refreshToken).toBeTruthy();
    expect((result.user as any).password).toBeUndefined();
    const createCallArg = (prisma.user.create as any).mock.calls[0][0].data;
    expect(createCallArg.password).not.toBe('secret123');
    const matches = await bcrypt.compare('secret123', createCallArg.password);
    expect(matches).toBe(true);
  });

  it('выбрасывает 409, если email уже существует', async () => {
    (prisma.user.findUnique as any).mockResolvedValue(mockUser);

    await expect(
      authService.register({ email: mockUser.email, password: 'secret123', name: 'New' }),
    ).rejects.toMatchObject({ status: 409 });
  });
});

describe('AuthService.login', () => {
  beforeEach(() => vi.clearAllMocks());

  it('успешно логинит при верном пароле', async () => {
    const hashed = await bcrypt.hash('correct-pass', 10);
    (prisma.user.findUnique as any).mockResolvedValue({ ...mockUser, password: hashed });

    const result = await authService.login({ email: mockUser.email, password: 'correct-pass' });
    expect(result.accessToken).toBeTruthy();
  });

  it('выбрасывает 401 при неверном пароле', async () => {
    const hashed = await bcrypt.hash('correct-pass', 10);
    (prisma.user.findUnique as any).mockResolvedValue({ ...mockUser, password: hashed });

    await expect(authService.login({ email: mockUser.email, password: 'wrong' })).rejects.toMatchObject({
      status: 401,
    });
  });

  it('выбрасывает 401, если пользователь не найден', async () => {
    (prisma.user.findUnique as any).mockResolvedValue(null);

    await expect(authService.login({ email: 'nope@test.com', password: 'x' })).rejects.toMatchObject({
      status: 401,
    });
  });
});

describe('AuthService.refresh', () => {
  beforeEach(() => vi.clearAllMocks());

  it('возвращает новый access-токен при валидном refresh-токене', () => {
    const refreshToken = jwt.sign(
      { userId: mockUser.id, role: mockUser.role },
      process.env.JWT_REFRESH_SECRET as string,
      { expiresIn: '7d' },
    );

    const result = authService.refresh(refreshToken);
    expect(result.accessToken).toBeTruthy();
    expect(jwt.verify(result.accessToken, process.env.JWT_SECRET as string)).toMatchObject({ userId: mockUser.id });
  });

  it('возвращает 401 при невалидном refresh-токене', () => {
    expect(() => authService.refresh('not-a-jwt')).toThrow(expect.objectContaining({ status: 401 }));
  });
});
