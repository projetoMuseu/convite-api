import { GuestRepository } from '../repositories/GuestRepository';
import { CreateGuestDTO, UpdateGuestDTO, GuestStatus } from '../entities/Guest';
import { generateUniqueCode } from '../utils/codeGenerator';
import { QRCodeGenerator } from '../utils/qrCodeGenerator';
import { EventService } from './EventService';

export class GuestService {
  private guestRepository: GuestRepository;
  private eventService: EventService;

  constructor() {
    this.guestRepository = new GuestRepository();
    this.eventService = new EventService();
  }

  async createGuest(data: CreateGuestDTO) {
    // Gerar código único
    let code = generateUniqueCode();
    let codeExists = await this.guestRepository.checkCodeExists(code);

    // Garantir que o código é único
    while (codeExists) {
      code = generateUniqueCode();
      codeExists = await this.guestRepository.checkCodeExists(code);
    }

    return await this.guestRepository.create({ ...data, code });
  }

  async getAllGuests(eventId: string) {
    return await this.guestRepository.findAll(eventId);
  }

  async getGuestById(id: string) {
    const guest = await this.guestRepository.findById(id);
    if (!guest) {
      throw new Error('Convidado não encontrado');
    }
    return guest;
  }

  async getGuestByCode(code: string) {
    const guest = await this.guestRepository.findByCode(code);
    if (!guest) {
      throw new Error('Código inválido');
    }
    return guest;
  }

  async updateGuest(id: string, data: UpdateGuestDTO) {
    await this.getGuestById(id);
    return await this.guestRepository.update(id, data);
  }

  async deleteGuest(id: string) {
    await this.getGuestById(id);
    return await this.guestRepository.delete(id);
  }

  async confirmPresence(code: string) {
    const guest = await this.getGuestByCode(code);

    // Validar status do evento usando EventService
    this.eventService.validateEventForConfirmation(guest.event);

    // Validar se já respondeu
    if (guest.status !== GuestStatus.PENDING) {
      throw new Error('Este convite já foi respondido anteriormente');
    }

    return await this.guestRepository.confirmPresence(guest.id);
  }

  async declinePresence(code: string) {
    const guest = await this.getGuestByCode(code);

    // Validar status do evento usando EventService
    this.eventService.validateEventForConfirmation(guest.event);

    // Validar se já respondeu
    if (guest.status !== GuestStatus.PENDING) {
      throw new Error('Este convite já foi respondido anteriormente');
    }

    return await this.guestRepository.declinePresence(guest.id);
  }

  async addCompanion(guestCode: string, companionCode: string) {
    // Buscar ambos os convidados de forma otimizada
    const guest = await this.guestRepository.findByCodeForCompanion(guestCode);
    const companion = await this.guestRepository.findByCodeForCompanion(companionCode);

    if (!guest) {
      throw new Error('Convidado principal não encontrado');
    }

    if (!companion) {
      throw new Error('Acompanhante não encontrado');
    }

    // VALIDAÇÕES DE NEGÓCIO

    // 1. Não pode adicionar a si mesmo
    if (guest.id === companion.id) {
      throw new Error('Você não pode se adicionar como seu próprio acompanhante');
    }

    // 2. Não pode adicionar convidado que recusou
    if (companion.status === GuestStatus.DECLINED) {
      throw new Error(
        'Não é possível adicionar este convidado como acompanhante, pois ele já informou que não comparecerá ao evento'
      );
    }

    // 3. Validar se o acompanhante está pendente ou confirmado
    if (companion.status !== GuestStatus.PENDING && companion.status !== GuestStatus.CONFIRMED) {
      throw new Error('Este convidado não pode ser adicionado como acompanhante');
    }

    // 4. Validar se ambos são do mesmo evento
    if (guest.eventId !== companion.eventId) {
      throw new Error('Os convidados devem ser do mesmo evento');
    }

    // 5. Validar se o convidado já tem acompanhante
    if (guest.companionId) {
      throw new Error('Este convidado já possui um acompanhante');
    }

    // 6. Verificar se o companion já é acompanhante de alguém
    const companionCheck = await this.guestRepository.findById(companion.id);
    if (companionCheck?.companion) {
      throw new Error('Este convidado já é acompanhante de outra pessoa');
    }

    return await this.guestRepository.addCompanion(guest.id, companion.id);
  }

  async removeCompanion(guestCode: string) {
    const guest = await this.getGuestByCode(guestCode);

    if (!guest.companionId) {
      throw new Error('Este convidado não possui acompanhante');
    }

    return await this.guestRepository.removeCompanion(guest.id);
  }

  async generateQRCode(code: string): Promise<string> {
    const guest = await this.guestRepository.findByCodeForQRCode(code);

    if (!guest) {
      throw new Error('Código inválido');
    }

    // Validar status do evento usando EventService
    this.eventService.validateEventForQRCode(guest.event);

    // Apenas convidados confirmados podem gerar QR Code
    if (guest.status !== GuestStatus.CONFIRMED) {
      throw new Error('Apenas convidados confirmados podem gerar QR Code');
    }

    const qrData = QRCodeGenerator.generateGuestQRData(guest.event.slug, guest.code);
    return await QRCodeGenerator.generateDataURL(qrData);
  }

  async validateQRCode(qrData: string): Promise<{
    valid: boolean;
    guest?: any;
    message: string;
  }> {
    const parsed = QRCodeGenerator.parseGuestQRData(qrData);

    if (!parsed) {
      return {
        valid: false,
        message: 'QR Code inválido',
      };
    }

    const { eventSlug, guestCode } = parsed;

    try {
      const guest = await this.getGuestByCode(guestCode);

      // Validar se o evento corresponde
      if (guest.event.slug !== eventSlug) {
        return {
          valid: false,
          message: 'QR Code não pertence a este evento',
        };
      }

      // Validar se evento foi cancelado
      if (guest.event.status === 'CANCELLED') {
        return {
          valid: false,
          message: 'Este evento foi cancelado',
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

  async checkIn(code: string) {
    const guest = await this.getGuestByCode(code);

    // Validar status do evento usando EventService
    this.eventService.validateEventForCheckIn(guest.event);

    // Apenas convidados confirmados podem fazer check-in
    if (guest.status !== GuestStatus.CONFIRMED) {
      throw new Error('Apenas convidados confirmados podem fazer check-in');
    }

    // Validar se já fez check-in
    if (guest.checkedInAt) {
      throw new Error('Check-in já realizado anteriormente');
    }

    return await this.guestRepository.checkIn(guest.id);
  }
}