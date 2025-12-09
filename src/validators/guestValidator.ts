import { z } from 'zod';

export const createGuestSchema = z.object({
  name: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres').max(100),
  email: z.email('E-mail inválido').optional().or(z.literal('')),
  phone: z.string().min(10, 'Telefone inválido').max(20).optional().or(z.literal('')),
  eventId: z.string().uuid('EventId inválido'),
});

export const updateGuestSchema = z.object({
  name: z.string().min(3).max(100).optional(),
  email: z.email().optional().or(z.literal('')),
  phone: z.string().min(10).max(20).optional().or(z.literal('')),
  status: z.enum(['PENDING', 'CONFIRMED', 'DECLINED']).optional(),
  companionId: z.uuid().nullable().optional(),
});

export const guestIdSchema = z.object({
  id: z.string().uuid('ID inválido'),
});

export const guestCodeSchema = z.object({
  code: z.string().length(4, 'Código deve ter 4 caracteres'),
});

export const addCompanionSchema = z.object({
  guestCode: z.string().length(4),
  companionCode: z.string().length(4),
});
