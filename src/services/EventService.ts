import { EventRepository } from '../repositories/EventRepository';
import { CreateEventDTO, UpdateEventDTO, EventStatus } from '../entities/Event';

export class EventService {
  private eventRepository: EventRepository;

  constructor() {
    this.eventRepository = new EventRepository();
  }

  async createEvent(data: CreateEventDTO) {
    // Validar se slug já existe
    const slugExists = await this.eventRepository.checkSlugExists(data.slug);
    if (slugExists) {
      throw new Error('Slug já está em uso');
    }

    return await this.eventRepository.create(data);
  }

  async getAllEvents(userId: string) {
    return await this.eventRepository.findAll(userId);
  }

  async getEventById(id: string) {
    const event = await this.eventRepository.findById(id);
    if (!event) {
      throw new Error('Evento não encontrado');
    }
    return event;
  }

  async getEventBySlug(slug: string) {
    const event = await this.eventRepository.findBySlug(slug);
    if (!event) {
      throw new Error('Evento não encontrado');
    }
    return event;
  }

  async updateEvent(id: string, data: UpdateEventDTO) {
    // Verificar se evento existe
    await this.getEventById(id);

    // Se está alterando o slug, validar se o novo slug já existe
    if (data.slug) {
      const slugExists = await this.eventRepository.checkSlugExists(data.slug, id);
      if (slugExists) {
        throw new Error('Slug já está em uso');
      }
    }

    return await this.eventRepository.update(id, data);
  }

  async deleteEvent(id: string) {
    // Verificar se evento existe
    await this.getEventById(id);

    return await this.eventRepository.delete(id);
  }

  async cancelEvent(id: string) {
    const event = await this.getEventById(id);

    // Não pode cancelar evento que já ocorreu
    if (new Date() > new Date(event.date)) {
      throw new Error('Não é possível cancelar um evento que já ocorreu');
    }

    // Não pode cancelar evento já cancelado
    if (event.status === EventStatus.CANCELLED) {
      throw new Error('Este evento já está cancelado');
    }

    return await this.eventRepository.update(id, { status: EventStatus.CANCELLED });
  }

  async completeEvent(id: string) {
    await this.getEventById(id);

    return await this.eventRepository.update(id, { status: EventStatus.COMPLETED });
  }

  // ========== MÉTODOS DE VALIDAÇÃO ==========

  /**
   * Valida se evento permite confirmação/recusa de presença
   */
  validateEventForConfirmation(event: any): void {
    const now = new Date();
    const eventDate = new Date(event.date);

    // Verificar se evento foi cancelado
    if (event.status === EventStatus.CANCELLED) {
      throw new Error('Este evento foi cancelado pelo organizador');
    }

    // Verificar se evento já ocorreu
    if (now > eventDate) {
      throw new Error('Este evento já ocorreu. Não é mais possível confirmar presença');
    }

    // Verificar prazo de confirmação
    if (event.confirmationDeadline) {
      const deadline = new Date(event.confirmationDeadline);
      if (now > deadline) {
        throw new Error('O prazo para confirmação de presença expirou');
      }
    }
  }

  /**
   * Valida se evento permite geração de QR Code
   */
  validateEventForQRCode(event: any): void {
    // Verificar se evento foi cancelado
    if (event.status === EventStatus.CANCELLED) {
      throw new Error('Este evento foi cancelado pelo organizador');
    }

    // QR Code pode ser gerado mesmo após o evento ou prazo expirado
    // Apenas eventos cancelados bloqueiam
  }

  /**
   * Valida se evento permite check-in
   */
  validateEventForCheckIn(event: any): void {
    const now = new Date();
    const eventDate = new Date(event.date);

    // Verificar se evento foi cancelado
    if (event.status === EventStatus.CANCELLED) {
      throw new Error('Este evento foi cancelado. Check-in não é possível');
    }

    // Check-in só pode ser feito no dia do evento ou após
    if (now < eventDate) {
      const daysUntilEvent = Math.ceil(
        (eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );
      throw new Error(
        `Check-in só poderá ser realizado no dia do evento (faltam ${daysUntilEvent} dia${
          daysUntilEvent > 1 ? 's' : ''
        })`
      );
    }
  }
}