import { prisma } from '../lib/prisma';
import { Prisma } from '@prisma/client';

export const userRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },
  findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  },
  create(data: Prisma.UserCreateInput) {
    return prisma.user.create({ data });
  },
  findMany(skip: number, take: number) {
    return prisma.user.findMany({ skip, take, orderBy: { createdAt: 'desc' } });
  },
  count() {
    return prisma.user.count();
  },
  update(id: string, data: Prisma.UserUpdateInput) {
    return prisma.user.update({ where: { id }, data });
  },
  delete(id: string) {
    return prisma.user.delete({ where: { id } });
  },
};
