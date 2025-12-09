import { Request, Response } from 'express';
import { GuestService } from '../services/GuestService';
import { GuestStatus } from '../entities/Guest';
import {
  createGuestSchema,
  updateGuestSchema,
  guestIdSchema,
  guestCodeSchema,
  addCompanionSchema,
} from '../validators/guestValidator';
import { ZodError } from 'zod';
import { QRCodeGenerator } from '../utils/qrCodeGenerator';

export class GuestController {
  private guestService: GuestService;

  constructor() {
    this.guestService = new GuestService();

    // Bind de todos os métodos
    this.create = this.create.bind(this);
    this.getAll = this.getAll.bind(this);
    this.getById = this.getById.bind(this);
    this.getByCode = this.getByCode.bind(this);
    this.update = this.update.bind(this);
    this.delete = this.delete.bind(this);
    this.confirmPresence = this.confirmPresence.bind(this);
    this.declinePresence = this.declinePresence.bind(this);
    this.addCompanion = this.addCompanion.bind(this);
    this.removeCompanion = this.removeCompanion.bind(this);
    this.checkIn = this.checkIn.bind(this);
    this.generateQRCode = this.generateQRCode.bind(this);
    this.validateQRCode = this.validateQRCode.bind(this);
  }

  create = async (req: Request, res: Response) => {
    try {
      const validatedData = createGuestSchema.parse(req.body);
      const guest = await this.guestService.createGuest(validatedData);

      return res.status(201).json({
        success: true,
        data: guest,
        message: 'Convidado criado com sucesso',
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
      const { eventId } = req.query;

      if (!eventId || typeof eventId !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'eventId é obrigatório',
        });
      }

      const guests = await this.guestService.getAllGuests(eventId);

      return res.status(200).json({
        success: true,
        data: guests,
        count: guests.length,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Erro ao buscar convidados',
      });
    }
  };

  getById = async (req: Request, res: Response) => {
    try {
      const { id } = guestIdSchema.parse(req.params);
      const guest = await this.guestService.getGuestById(id);

      return res.status(200).json({
        success: true,
        data: guest,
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
        message: 'Erro ao buscar convidado',
      });
    }
  };

  getByCode = async (req: Request, res: Response) => {
    try {
      const { code } = guestCodeSchema.parse(req.params);
      const guest = await this.guestService.getGuestByCode(code);

      return res.status(200).json({
        success: true,
        data: guest,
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
        message: 'Erro ao buscar convidado',
      });
    }
  };

  update = async (req: Request, res: Response) => {
    try {
      const { id } = guestIdSchema.parse(req.params);
      const validatedData = updateGuestSchema.parse(req.body);

      const updateData = {
        ...validatedData,
        status: validatedData.status as GuestStatus | undefined,
      };

      const guest = await this.guestService.updateGuest(id, updateData);

      return res.status(200).json({
        success: true,
        data: guest,
        message: 'Convidado atualizado com sucesso',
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
        message: 'Erro ao atualizar convidado',
      });
    }
  };

  delete = async (req: Request, res: Response) => {
    try {
      const { id } = guestIdSchema.parse(req.params);
      await this.guestService.deleteGuest(id);

      return res.status(200).json({
        success: true,
        message: 'Convidado deletado com sucesso',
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
        message: 'Erro ao deletar convidado',
      });
    }
  };

  confirmPresence = async (req: Request, res: Response) => {
    try {
      const { code } = guestCodeSchema.parse(req.body);
      const guest = await this.guestService.confirmPresence(code);

      return res.status(200).json({
        success: true,
        data: guest,
        message: 'Presença confirmada com sucesso',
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

  declinePresence = async (req: Request, res: Response) => {
    try {
      const { code } = guestCodeSchema.parse(req.body);
      const guest = await this.guestService.declinePresence(code);

      return res.status(200).json({
        success: true,
        data: guest,
        message: 'Resposta registrada com sucesso',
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

  addCompanion = async (req: Request, res: Response) => {
    try {
      const { guestCode, companionCode } = addCompanionSchema.parse(req.body);
      const guest = await this.guestService.addCompanion(guestCode, companionCode);

      return res.status(200).json({
        success: true,
        data: guest,
        message: 'Acompanhante adicionado com sucesso',
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Dados inválidos',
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
        message: 'Erro ao adicionar acompanhante',
      });
    }
  };

  removeCompanion = async (req: Request, res: Response) => {
    try {
      const { code } = guestCodeSchema.parse(req.body);
      const guest = await this.guestService.removeCompanion(code);

      return res.status(200).json({
        success: true,
        data: guest,
        message: 'Acompanhante removido com sucesso',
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
        message: 'Erro ao remover acompanhante',
      });
    }
  };

  checkIn = async (req: Request, res: Response) => {
    try {
      const { code } = guestCodeSchema.parse(req.body);
      const guest = await this.guestService.checkIn(code);

      return res.status(200).json({
        success: true,
        data: guest,
        message: 'Check-in realizado com sucesso',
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
        message: 'Erro ao realizar check-in',
      });
    }
  };

  generateQRCode = async (req: Request, res: Response) => {
    try {
      console.log('🔍 [QR Code] Início da requisição');
      const { code } = guestCodeSchema.parse(req.params);
      console.log('🔍 [QR Code] Código validado:', code);

      console.log('🔍 [QR Code] Chamando service...');
      const qrCodeDataURL = await this.guestService.generateQRCode(code);
      console.log('🔍 [QR Code] QR Code gerado com sucesso');

      return res.status(200).json({
        success: true,
        data: {
          qrCode: qrCodeDataURL,
        },
        message: 'QR Code gerado com sucesso',
      });
    } catch (error) {
      console.error('❌ [QR Code] Erro capturado:', error);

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
        message: 'Erro ao gerar QR Code',
      });
    }
  };

  async validateQRCode(qrData: string): Promise<{
    valid: boolean;
    guest?: any;
    message: string;
  }> {
    // Parse dos dados do QR Code
    const parsed = QRCodeGenerator.parseGuestQRData(qrData);

    if (!parsed) {
      return {
        valid: false,
        message: 'QR Code inválido',
      };
    }

    const { eventSlug, guestCode } = parsed;

    try {
      // Buscar convidado
      const guest = await this.guestService.getGuestByCode(guestCode);

      // Validar se o evento corresponde
      if (guest.event.slug !== eventSlug) {
        return {
          valid: false,
          message: 'QR Code não pertence a este evento',
        };
      }

      // Validar status
      if (guest.status !== GuestStatus.CONFIRMED) {
        return {
          valid: false,
          message: 'Convidado não confirmou presença',
        };
      }

      // Validar se já fez check-in
      if (guest.checkedInAt) {
        return {
          valid: true,
          guest,
          message: 'Check-in já realizado anteriormente',
        };
      }

      return {
        valid: true,
        guest,
        message: 'QR Code válido',
      };
    } catch {
      return {
        valid: false,
        message: 'Convidado não encontrado',
      };
    }
  }
}
