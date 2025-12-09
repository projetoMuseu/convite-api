import QRCode from 'qrcode';

export interface QRCodeDataURLOptions {
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
  type?: 'image/png' | 'image/jpeg' | 'image/webp';
  quality?: number;
  margin?: number;
  width?: number;
  color?: {
    dark?: string;
    light?: string;
  };
}

export interface QRCodeBufferOptions {
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
  type?: 'png'; // Buffer só aceita 'png'
  quality?: number;
  margin?: number;
  width?: number;
  color?: {
    dark?: string;
    light?: string;
  };
}

export class QRCodeGenerator {
  /**
   * Gera QR Code como Data URL (base64)
   */
  static async generateDataURL(data: string, options?: QRCodeDataURLOptions): Promise<string> {
    try {
      const defaultOptions = {
        errorCorrectionLevel: 'M' as const,
        type: 'image/png' as const,
        quality: 0.95,
        margin: 1,
        width: 300,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
        ...options,
      };

      return await QRCode.toDataURL(data, defaultOptions);
    } catch (error) {
      throw new Error('Erro ao gerar QR Code');
    }
  }

  /**
   * Gera QR Code como Buffer
   */
  static async generateBuffer(data: string, options?: QRCodeBufferOptions): Promise<Buffer> {
    try {
      const defaultOptions = {
        errorCorrectionLevel: 'M' as const,
        type: 'png' as const, // Buffer aceita apenas 'png'
        margin: 1,
        width: 300,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
        ...options,
      };

      return await QRCode.toBuffer(data, defaultOptions);
    } catch (error) {
      throw new Error('Erro ao gerar QR Code');
    }
  }

  /**
   * Gera conteúdo do QR Code para convidado
   * Formato: eventSlug|guestCode|timestamp
   */
  static generateGuestQRData(eventSlug: string, guestCode: string): string {
    const timestamp = Date.now();
    return `${eventSlug}|${guestCode}|${timestamp}`;
  }

  /**
   * Parse do conteúdo do QR Code
   */
  static parseGuestQRData(qrData: string): {
    eventSlug: string;
    guestCode: string;
    timestamp: number;
  } | null {
    try {
      const parts = qrData.split('|');

      if (parts.length !== 3) {
        return null;
      }

      const [eventSlug, guestCode, timestampStr] = parts;
      const timestamp = parseInt(timestampStr, 10);

      if (!eventSlug || !guestCode || isNaN(timestamp)) {
        return null;
      }

      return {
        eventSlug,
        guestCode,
        timestamp,
      };
    } catch {
      return null;
    }
  }
}
