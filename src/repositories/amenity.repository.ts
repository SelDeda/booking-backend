import { prisma } from '../lib/prisma';
import { Prisma } from '@prisma/client';

export const amenityRepository = {
  findMany() {
    return prisma.amenity.findMany({ orderBy: { name: 'asc' } });
  },
  findById(id: string) {
    return prisma.amenity.findUnique({ where: { id } });
  },
  create(data: Prisma.AmenityCreateInput) {
    return prisma.amenity.create({ data });
  },
  delete(id: string) {
    return prisma.amenity.delete({ where: { id } });
  },
};
