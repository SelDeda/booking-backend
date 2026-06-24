import { userRepository } from '../repositories/user.repository';
import { AppError } from '../lib/AppError';
import { User } from '@prisma/client';

function omitPassword(user: User) {
  const { password, ...rest } = user;
  return rest;
}

export const usersService = {
  async getMany(page: number, pageSize: number) {
    const skip = (page - 1) * pageSize;
    const [data, total] = await Promise.all([
      userRepository.findMany(skip, pageSize),
      userRepository.count(),
    ]);
    return { data: data.map(omitPassword), total, page, pageSize };
  },

  async getById(id: string) {
    const user = await userRepository.findById(id);
    if (!user) throw new AppError(404, 'Пользователь не найден');
    return omitPassword(user);
  },

  async update(id: string, requesterId: string, dto: { name?: string; avatar?: string }) {
    if (id !== requesterId) throw new AppError(403, 'Нельзя изменить чужой профиль');
    const user = await userRepository.update(id, dto);
    return omitPassword(user);
  },

  async remove(id: string) {
    const user = await userRepository.findById(id);
    if (!user) throw new AppError(404, 'Пользователь не найден');
    await userRepository.delete(id);
  },
};
