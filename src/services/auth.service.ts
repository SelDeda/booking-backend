import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { userRepository } from '../repositories/user.repository';
import { AppError } from '../lib/AppError';
import { Role, User } from '@prisma/client';

interface AuthResult {
  accessToken: string;
  refreshToken: string;
  user: Omit<User, 'password'>;
}

function sign(userId: string, role: Role) {
  const accessToken = jwt.sign({ userId, role }, process.env.JWT_SECRET as string, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ userId, role }, process.env.JWT_REFRESH_SECRET as string, { expiresIn: '7d' });
  return { accessToken, refreshToken };
}

function omitPassword(user: User): Omit<User, 'password'> {
  const { password, ...rest } = user;
  return rest;
}

export const authService = {
  async register(dto: { email: string; password: string; name: string }): Promise<AuthResult> {
    const existing = await userRepository.findByEmail(dto.email);
    if (existing) throw new AppError(409, 'Пользователь с таким email уже существует');
    const hashed = await bcrypt.hash(dto.password, 10);
    const user = await userRepository.create({ email: dto.email, password: hashed, name: dto.name });
    const tokens = sign(user.id, user.role);
    return { ...tokens, user: omitPassword(user) };
  },

  async login(dto: { email: string; password: string }): Promise<AuthResult> {
    const user = await userRepository.findByEmail(dto.email);
    if (!user) throw new AppError(401, 'Неверный email или пароль');
    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) throw new AppError(401, 'Неверный email или пароль');
    const tokens = sign(user.id, user.role);
    return { ...tokens, user: omitPassword(user) };
  },

  refresh(refreshToken: string): { accessToken: string } {
    try {
      const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET as string) as {
        userId: string;
        role: Role;
      };
      const accessToken = jwt.sign(
        { userId: payload.userId, role: payload.role },
        process.env.JWT_SECRET as string,
        { expiresIn: '15m' },
      );
      return { accessToken };
    } catch {
      throw new AppError(401, 'Невалидный refresh-токен');
    }
  },
};
