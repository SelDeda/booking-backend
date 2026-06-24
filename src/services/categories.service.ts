import { categoryRepository } from '../repositories/category.repository';
import { AppError } from '../lib/AppError';

export const categoriesService = {
  getMany() {
    return categoryRepository.findMany();
  },
  async create(dto: { name: string; icon: string; slug: string }) {
    return categoryRepository.create(dto);
  },
  async update(id: string, dto: { name?: string; icon?: string; slug?: string }) {
    const existing = await categoryRepository.findById(id);
    if (!existing) throw new AppError(404, 'Категория не найдена');
    return categoryRepository.update(id, dto);
  },
  async remove(id: string) {
    const existing = await categoryRepository.findById(id);
    if (!existing) throw new AppError(404, 'Категория не найдена');
    await categoryRepository.delete(id);
  },
};
