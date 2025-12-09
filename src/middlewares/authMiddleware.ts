import { Request, Response, NextFunction } from 'express';
import { JWTHelper } from '../utils/jwtHelper';

// Estender Request do Express para incluir userId
declare global {
  namespace Express {
    interface Request {
      userId?: string;
      userEmail?: string;
    }
  }
}

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    // Buscar token no header Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: 'Token não fornecido',
      });
    }

    // Formato esperado: "Bearer TOKEN"
    const parts = authHeader.split(' ');

    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({
        success: false,
        message: 'Formato de token inválido',
      });
    }

    const token = parts[1];

    // Verificar token
    const payload = JWTHelper.verify(token);

    if (!payload) {
      return res.status(401).json({
        success: false,
        message: 'Token inválido ou expirado',
      });
    }

    // Adicionar dados do usuário à requisição
    req.userId = payload.userId;
    req.userEmail = payload.email;

    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Erro na autenticação',
    });
  }
};