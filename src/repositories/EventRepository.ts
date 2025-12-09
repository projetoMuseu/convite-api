import prisma from '../config/database';
import { CreateEventDTO, UpdateEventDTO } from '../entities/Event';

export class EventRepository {
  async create(data: CreateEventDTO) {
    return await prisma.event.create({
      data: {
        ...data,
        date: new Date(data.date),
      },
    });
  }

  async findAll(userId: string) {
    return await prisma.event.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
    });
  }

  async findById(id: string) {
    return await prisma.event.findUnique({
      where: { id },
    });
  }

  async findBySlug(slug: string) {
    return await prisma.event.findUnique({
      where: { slug },
    });
  }

  async update(id: string, data: UpdateEventDTO) {
    return await prisma.event.update({
      where: { id },
      data: {
        ...data,
        date: data.date ? new Date(data.date) : undefined,
      },
    });
  }

  async delete(id: string) {
    return await prisma.event.delete({
      where: { id },
    });
  }

  async checkSlugExists(slug: string, excludeId?: string) {
    const event = await prisma.event.findUnique({
      where: { slug },
    });

    if (!event) return false;
    if (excludeId && event.id === excludeId) return false;

    return true;
  }
}
