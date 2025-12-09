import { Request, Response } from 'express';
import { AuthService } from '../services/AuthService';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  resendVerificationSchema,
} from '../validators/authValidator';
import { ZodError } from 'zod';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();

    // Bind
    this.register = this.register.bind(this);
    this.login = this.login.bind(this);
    this.getProfile = this.getProfile.bind(this);
    this.verifyEmail = this.verifyEmail.bind(this);
    this.resendVerificationEmail = this.resendVerificationEmail.bind(this);
    this.forgotPassword = this.forgotPassword.bind(this);
    this.resetPassword = this.resetPassword.bind(this);
    this.googleAuth = this.googleAuth.bind(this);
    this.googleCallback = this.googleCallback.bind(this);
    this.googleCallbackError = this.googleCallbackError.bind(this);
  }

  register = async (req: Request, res: Response) => {
    try {
      const validatedData = registerSchema.parse(req.body);
      const result = await this.authService.register(validatedData);

      return res.status(201).json({
        success: true,
        data: result,
        message:
          'Usuário registrado com sucesso! Verifique seu e-mail para ativar sua conta.',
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

  login = async (req: Request, res: Response) => {
    try {
      const validatedData = loginSchema.parse(req.body);
      const result = await this.authService.login(validatedData);

      // Avisar se e-mail não está verificado
      if (!result.user.isEmailVerified) {
        return res.status(200).json({
          success: true,
          data: result,
          message:
            'Login realizado com sucesso! Atenção: seu e-mail ainda não foi verificado.',
          warning: 'email_not_verified',
        });
      }

      return res.status(200).json({
        success: true,
        data: result,
        message: 'Login realizado com sucesso',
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
        return res.status(401).json({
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

  verifyEmail = async (req: Request, res: Response) => {
    try {
      const validatedData = verifyEmailSchema.parse(req.query);
      const result = await this.authService.verifyEmail(validatedData);

      return res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Token inválido',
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
        message: 'Erro ao verificar e-mail',
      });
    }
  };

  resendVerificationEmail = async (req: Request, res: Response) => {
    try {
      const validatedData = resendVerificationSchema.parse(req.body);
      const result = await this.authService.resendVerificationEmail(validatedData.email);

      return res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          message: 'E-mail inválido',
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
        message: 'Erro ao reenviar e-mail de verificação',
      });
    }
  };

  forgotPassword = async (req: Request, res: Response) => {
    try {
      const validatedData = forgotPasswordSchema.parse(req.body);
      const result = await this.authService.forgotPassword(validatedData);

      return res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          message: 'E-mail inválido',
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
        message: 'Erro ao processar solicitação',
      });
    }
  };

  resetPassword = async (req: Request, res: Response) => {
    try {
      const validatedData = resetPasswordSchema.parse(req.body);
      const result = await this.authService.resetPassword(validatedData);

      return res.status(200).json({
        success: true,
        message: result.message,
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
        message: 'Erro ao redefinir senha',
      });
    }
  };

  getProfile = async (req: Request, res: Response) => {
    try {
      const userId = req.userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Usuário não autenticado',
        });
      }

      const profile = await this.authService.getProfile(userId);

      return res.status(200).json({
        success: true,
        data: profile,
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
        message: 'Erro ao buscar perfil',
      });
    }
  };

  googleAuth = async (_req: Request, res: Response) => {
    res.redirect('/api/auth/google');
  };

  googleCallback = async (req: Request, res: Response) => {
    try {
      const authResponse = req.user as any;

      if (!authResponse || !authResponse.token) {
        return res.redirect(`${process.env.FRONTEND_URL}/login?error=authentication_failed`);
      }

      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      return res.redirect(
        `${frontendUrl}/auth/callback?token=${authResponse.token}&user=${encodeURIComponent(
          JSON.stringify(authResponse.user)
        )}`
      );
    } catch (error) {
      console.error('Erro no callback do Google:', error);
      return res.redirect(`${process.env.FRONTEND_URL}/login?error=server_error`);
    }
  };

  googleCallbackError = async (_req: Request, res: Response) => {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    return res.redirect(`${frontendUrl}/login?error=google_auth_failed`);
  };
}