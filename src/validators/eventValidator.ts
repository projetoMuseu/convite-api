import { z } from 'zod';

export const createEventSchema = z.object({
  name: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres').max(100),
  description: z.string().max(500).optional(),
  date: z.iso.datetime('Data inválida'),
  time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Horário inválido (HH:MM)'),
  location: z.string().min(3, 'Local deve ter no mínimo 3 caracteres').max(200),
  slug: z
    .string()
    .min(3)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug inválido (use apenas letras minúsculas, números e hífens)'),
  confirmationDeadline: z.iso.datetime().optional(),
});

export const updateEventSchema = z.object({
  name: z.string().min(3).max(100).optional(),
  description: z.string().max(500).optional(),
  date: z.iso.datetime().optional(),
  time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
  location: z.string().min(3).max(200).optional(),
  slug: z
    .string()
    .min(3)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  status: z.enum(['ACTIVE', 'CANCELLED', 'COMPLETED']).optional(),
  confirmationDeadline: z.iso.datetime().optional(),
});

export const eventIdSchema = z.object({
  id: z.string().uuid('ID inválido'),
});

export const eventSlugSchema = z.object({
  slug: z.string().min(3),
});