export interface Guest {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  code: string;
  status: GuestStatus;
  eventId: string;
  confirmedAt: Date | null;
  checkedInAt: Date | null;
  companionId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export enum GuestStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  DECLINED = 'DECLINED',
}

export interface CreateGuestDTO {
  name: string;
  email?: string;
  phone?: string;
  eventId: string;
}

export interface UpdateGuestDTO {
  name?: string;
  email?: string;
  phone?: string;
  status?: GuestStatus;
  companionId?: string | null;
}

export interface ConfirmPresenceDTO {
  code: string;
}

export interface DeclinePresenceDTO {
  code: string;
}

export interface AddCompanionDTO {
  guestCode: string;
  companionCode: string;
}
