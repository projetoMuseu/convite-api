import prisma from '../config/database';
import { CreateGuestDTO, UpdateGuestDTO, GuestStatus } from '../entities/Guest';

export class GuestRepository {
  async create(data: CreateGuestDTO & { code: string }) {
    return await prisma.guest.create({
      data: {
        name: data.name,
        email: data.email || null,
        phone: data.phone || null,
        code: data.code,
        eventId: data.eventId,
        status: GuestStatus.PENDING,
      },
    });
  }

  async findAll(eventId: string) {
    return await prisma.guest.findMany({
      where: { eventId },
      include: {
        companion: {
          select: {
            id: true,
            name: true,
            code: true,
            status: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string) {
    return await prisma.guest.findUnique({
      where: { id },
      include: {
        companion: {
          select: {
            id: true,
            name: true,
            code: true,
            status: true,
            email: true,
            phone: true,
          },
        },
        event: {
          select: {
            id: true,
            name: true,
            slug: true,
            date: true,
            time: true,
            location: true,
          },
        },
      },
    });
  }

  async findByCode(code: string) {
    return await prisma.guest.findUnique({
      where: { code },
      include: {
        companion: {
          select: {
            id: true,
            name: true,
            code: true,
            status: true,
            email: true,
            phone: true,
          },
        },
        event: {
          select: {
            id: true,
            name: true,
            slug: true,
            date: true,
            time: true,
            location: true,
            description: true,
            status: true,
            confirmationDeadline: true,
          },
        },
      },
    });
  }

  async findByCodeForQRCode(code: string) {
    return await prisma.guest.findUnique({
      where: { code },
      select: {
        id: true,
        code: true,
        status: true,
        event: {
          select: {
            slug: true,
            status: true,
            date: true,
            confirmationDeadline: true,
          },
        },
      },
    });
  }

  async findByCodeForCompanion(code: string) {
    return await prisma.guest.findUnique({
      where: { code },
      select: {
        id: true,
        name: true,
        code: true,
        status: true,
        eventId: true,
        companionId: true,
      },
    });
  }

  async update(id: string, data: UpdateGuestDTO) {
    return await prisma.guest.update({
      where: { id },
      data: {
        name: data.name,
        email: data.email !== undefined ? data.email || null : undefined,
        phone: data.phone !== undefined ? data.phone || null : undefined,
        status: data.status,
        companionId: data.companionId !== undefined ? data.companionId : undefined,
      },
    });
  }

  async delete(id: string) {
    return await prisma.guest.delete({
      where: { id },
    });
  }

  async checkCodeExists(code: string): Promise<boolean> {
    const guest = await prisma.guest.findUnique({
      where: { code },
    });
    return !!guest;
  }

  async confirmPresence(id: string) {
    return await prisma.guest.update({
      where: { id },
      data: {
        status: GuestStatus.CONFIRMED,
        confirmedAt: new Date(),
      },
    });
  }

  async declinePresence(id: string) {
    return await prisma.guest.update({
      where: { id },
      data: {
        status: GuestStatus.DECLINED,
        confirmedAt: new Date(),
      },
    });
  }

  async checkIn(id: string) {
    return await prisma.guest.update({
      where: { id },
      data: {
        checkedInAt: new Date(),
      },
    });
  }

  async addCompanion(guestId: string, companionId: string) {
    return await prisma.guest.update({
      where: { id: guestId },
      data: {
        companionId,
      },
    });
  }

  async removeCompanion(guestId: string) {
    return await prisma.guest.update({
      where: { id: guestId },
      data: {
        companionId: null,
      },
    });
  }
}
