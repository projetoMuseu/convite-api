import { randomBytes } from 'crypto';

export class TokenGenerator {
  /**
   * Gera token aleatório para verificação de e-mail ou reset de senha
   */
  static generate(): string {
    return randomBytes(32).toString('hex');
  }

  /**
   * Gera código numérico de 6 dígitos (para OTP futuro)
   */
  static generateNumeric(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
}