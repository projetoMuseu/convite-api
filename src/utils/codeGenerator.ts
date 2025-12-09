import { customAlphabet } from 'nanoid';

// Gera códigos como: XLR8, AB12, CD34
// Usando apenas letras maiúsculas e números (sem caracteres confusos como 0, O, I, 1)
const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const nanoid = customAlphabet(alphabet, 4);

export const generateUniqueCode = (): string => {
  return nanoid();
};

// Validar formato do código
export const isValidCodeFormat = (code: string): boolean => {
  const regex = /^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4}$/;
  return regex.test(code);
};
