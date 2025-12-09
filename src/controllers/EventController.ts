import { Request, Response } from 'express';
import { EventService } from '../services/EventService';
import { EventStatus } from '../entities/Event';
import {
  createEventSchema,
  updateEventSchema,
  eventIdSchema,
  eventSlugSchema,
} from '../validators/eventValidator';
import { ZodError } from 'zod';

export class EventController {
  private eventService: EventService;

  constructor() {
    this.eventService = new EventService();

    // Bind de todos os métodos
    this.create = this.create.bind(this);
    this.getAll = this.getAll.bind(this);
    this.getById = this.getById.bind(this);
    this.getBySlug = this.getBySlug.bind(this);
    this.update = this.update.bind(this);
    this.delete = this.delete.bind(this);
  }

  create = async (req: Request, res: Response) => {
    try {
      const validatedData = createEventSchema.parse(req.body);

      // Converter tipos para o DTO
      const eventData = {
        ...validatedData,
        date: new Date(validatedData.date),
        confirmationDeadline: validatedData.confirmationDeadline
          ? new Date(validatedData.confirmationDeadline)
          : undefined,
        userId: req.userId!,
      };

      const event = await this.eventService.createEvent(eventData);

      return res.status(201).json({
        success: true,
        data: event,
        message: 'Evento criado com sucesso',
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Erro de validação',
          errors: error.issues,
        });
      }

      if (error instanceof Error) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
      });
    }
  };

  getAll = async (req: Request, res: Response) => {
    try {
      const userId = req.userId!;
      const events = await this.eventService.getAllEvents(userId);

      return res.status(200).json({
        success: true,
        data: events,
        count: events.length,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Erro ao buscar eventos',
      });
    }
  };

  getById = async (req: Request, res: Response) => {
    try {
      const { id } = eventIdSchema.parse(req.params);
      const event = await this.eventService.getEventById(id);

      return res.status(200).json({
        success: true,
        data: event,
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          message: 'ID inválido',
        });
      }

      if (error instanceof Error) {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Erro ao buscar evento',
      });
    }
  };

  getBySlug = async (req: Request, res: Response) => {
    try {
      const { slug } = eventSlugSchema.parse(req.params);
      const event = await this.eventService.getEventBySlug(slug);

      return res.status(200).json({
        success: true,
        data: event,
      });
    } catch (error) {
      if (error instanceof Error) {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Erro ao buscar evento',
      });
    }
  };

  update = async (req: Request, res: Response) => {
    try {
      const { id } = eventIdSchema.parse(req.params);
      const validatedData = updateEventSchema.parse(req.body);

      // Converter tipos para o DTO
      const updateData = {
        ...validatedData,
        date: validatedData.date ? new Date(validatedData.date) : undefined,
        confirmationDeadline: validatedData.confirmationDeadline
          ? new Date(validatedData.confirmationDeadline)
          : undefined,
        status: validatedData.status as EventStatus | undefined,
      };

      const event = await this.eventService.updateEvent(id, updateData);

      return res.status(200).json({
        success: true,
        data: event,
        message: 'Evento atualizado com sucesso',
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Erro de validação',
          errors: error.issues,
        });
      }

      if (error instanceof Error) {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Erro ao atualizar evento',
      });
    }
  };

  delete = async (req: Request, res: Response) => {
    try {
      const { id } = eventIdSchema.parse(req.params);
      await this.eventService.deleteEvent(id);

      return res.status(200).json({
        success: true,
        message: 'Evento deletado com sucesso',
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          message: 'ID inválido',
        });
      }

      if (error instanceof Error) {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Erro ao deletar evento',
      });
    }
  };
}