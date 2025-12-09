import { Request, Response } from 'express';
import { EventService } from '../services/EventService';
import { GuestService } from '../services/GuestService';
import { eventSlugSchema } from '../validators/eventValidator';
import { guestCodeSchema } from '../validators/guestValidator';
import { ZodError } from 'zod';

export class PublicController {
  private eventService: EventService;
  private guestService: GuestService;

  constructor() {
    this.eventService = new EventService();
    this.guestService = new GuestService();

    // Bind
    this.getEventBySlug = this.getEventBySlug.bind(this);
    this.getGuestByCode = this.getGuestByCode.bind(this);
    this.confirmPresence = this.confirmPresence.bind(this);
    this.declinePresence = this.declinePresence.bind(this);
    this.getQRCode = this.getQRCode.bind(this);
  }

  /**
   * GET /public/events/:slug
   * Buscar detalhes públicos do evento
   */
  getEventBySlug = async (req: Request, res: Response) => {
    try {
      const { slug } = eventSlugSchema.parse(req.params);
      const event = await this.eventService.getEventBySlug(slug);

      // Verificar se evento foi cancelado
      if (event.status === 'CANCELLED') {
        return res.status(410).json({
          success: false,
          message: 'Este evento foi cancelado pelo organizador',
          data: {
            name: event.name,
            status: event.status,
          },
        });
      }

      // Retornar apenas dados públicos
      const publicEvent = {
        name: event.name,
        description: event.description,
        date: event.date,
        time: event.time,
        location: event.location,
        slug: event.slug,
        status: event.status,
        confirmationDeadline: event.confirmationDeadline,
      };

      return res.status(200).json({
        success: true,
        data: publicEvent,
      });
    } catch (error) {
      if (error instanceof Error) {
        return res.status(404).json({
          success: false,
          message: 'Evento não encontrado',
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Erro ao buscar evento',
      });
    }
  };

  /**
   * GET /public/guest/:code
   * Buscar status do convidado
   */
  getGuestByCode = async (req: Request, res: Response) => {
    try {
      const { code } = guestCodeSchema.parse(req.params);
      const guest = await this.guestService.getGuestByCode(code);

      // Retornar apenas dados públicos
      const publicGuest = {
        name: guest.name,
        code: guest.code,
        status: guest.status,
        confirmedAt: guest.confirmedAt,
        event: {
          id: guest.event.id,
          name: guest.event.name,
          description: guest.event.description,
          date: guest.event.date,
          time: guest.event.time,
          location: guest.event.location,
          slug: guest.event.slug,
        },
        companion: guest.companion
          ? {
              name: guest.companion.name,
              code: guest.companion.code,
              status: guest.companion.status,
            }
          : null,
      };

      return res.status(200).json({
        success: true,
        data: publicGuest,
      });
    } catch (error) {
      if (error instanceof Error) {
        return res.status(404).json({
          success: false,
          message: 'Código inválido',
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Erro ao buscar convidado',
      });
    }
  };

  /**
   * POST /public/confirm
   * Confirmar presença
   */
  confirmPresence = async (req: Request, res: Response) => {
    try {
      const { code } = guestCodeSchema.parse(req.body);
      const guest = await this.guestService.confirmPresence(code);

      return res.status(200).json({
        success: true,
        data: {
          name: guest.name,
          code: guest.code,
          status: guest.status,
          confirmedAt: guest.confirmedAt,
        },
        message: 'Presença confirmada com sucesso! 🎉',
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Código inválido',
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
        message: 'Erro ao confirmar presença',
      });
    }
  };

  /**
   * POST /public/decline
   * Recusar convite
   */
  declinePresence = async (req: Request, res: Response) => {
    try {
      const { code } = guestCodeSchema.parse(req.body);
      const guest = await this.guestService.declinePresence(code);

      return res.status(200).json({
        success: true,
        data: {
          name: guest.name,
          code: guest.code,
          status: guest.status,
        },
        message: 'Resposta registrada. Sentiremos sua falta! 😢',
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Código inválido',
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
        message: 'Erro ao registrar resposta',
      });
    }
  };

  /**
   * GET /public/qrcode/:code
   * Gerar QR Code (apenas para confirmados)
   */
  getQRCode = async (req: Request, res: Response) => {
    try {
      const { code } = guestCodeSchema.parse(req.params);
      const qrCodeDataURL = await this.guestService.generateQRCode(code);

      return res.status(200).json({
        success: true,
        data: {
          qrCode: qrCodeDataURL,
        },
        message: 'QR Code gerado com sucesso',
      });
    } catch (error) {
      if (error instanceof Error) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Erro ao gerar QR Code',
      });
    }
  };
}