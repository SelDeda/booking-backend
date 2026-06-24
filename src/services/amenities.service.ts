import { amenityRepository } from '../repositories/amenity.repository';
import { AppError } from '../lib/AppError';

export const amenitiesService = {
  getMany() {
    return amenityRepository.findMany();
  },
  create(dto: { name: string; icon: string }) {
    return amenityRepository.create(dto);
  },
  async remove(id: string) {
    const existing = await amenityRepository.findById(id);
    if (!existing) throw new AppError(404, 'Удобство не найдено');
    await amenityRepository.delete(id);
  },
};
