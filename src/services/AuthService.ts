import { UserRepository } from '../repositories/UserRepository';
import {
  RegisterDTO,
  LoginDTO,
  AuthResponse,
  ForgotPasswordDTO,
  ResetPasswordDTO,
  VerifyEmailDTO,
} from '../entities/Auth';
import { JWTHelper } from '../utils/jwtHelper';
import { PasswordHelper } from '../utils/passwordHelper';
import { TokenGenerator } from '../utils/tokenGenerator';
import { EmailService } from './EmailService';

export class AuthService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async register(data: RegisterDTO): Promise<AuthResponse> {
    // Verificar se usuário já existe
    const existingUser = await this.userRepository.findByEmail(data.email);

    if (existingUser) {
      throw new Error('E-mail já cadastrado');
    }

    // Hash da senha
    const hashedPassword = await PasswordHelper.hash(data.password);

    // Gerar token de verificação
    const emailVerifyToken = TokenGenerator.generate();

    // Criar usuário
    const user = await this.userRepository.create({
      ...data,
      password: hashedPassword,
      emailVerifyToken,
    });

    // Enviar e-mail de verificação
    try {
      await EmailService.sendVerificationEmail(user.email, user.name, emailVerifyToken);
    } catch (error) {
      console.error('Erro ao enviar e-mail de verificação:', error);
      // Não bloqueia o cadastro se o e-mail falhar
    }

    // Gerar token JWT
    const token = JWTHelper.generate({
      userId: user.id,
      email: user.email,
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        isEmailVerified: user.isEmailVerified,
      },
      token,
    };
  }

  async login(data: LoginDTO): Promise<AuthResponse> {
    // Buscar usuário
    const user = await this.userRepository.findByEmail(data.email);

    if (!user) {
      throw new Error('E-mail ou senha inválidos');
    }

    // Verificar se tem senha (não usou apenas Google OAuth)
    if (!user.password) {
      throw new Error(
        'Esta conta foi criada com Google. Use o botão "Entrar com Google"'
      );
    }

    // Validar senha
    const isPasswordValid = await PasswordHelper.compare(data.password, user.password);

    if (!isPasswordValid) {
      throw new Error('E-mail ou senha inválidos');
    }

    // Gerar token JWT
    const token = JWTHelper.generate({
      userId: user.id,
      email: user.email,
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        isEmailVerified: user.isEmailVerified,
      },
      token,
    };
  }

  async loginWithGoogle(googleId: string, email: string, name: string): Promise<AuthResponse> {
    // Buscar usuário por Google ID
    let user = await this.userRepository.findByGoogleId(googleId);

    // Se não existir, criar novo usuário
    if (!user) {
      // Verificar se já existe usuário com este e-mail
      const existingUser = await this.userRepository.findByEmail(email);

      if (existingUser) {
        throw new Error('E-mail já cadastrado com outro método de login');
      }

      // Criar usuário (Google OAuth já é verificado)
      user = await this.userRepository.create({
        name,
        email,
        googleId,
        password: '', // Não tem senha
        emailVerifyToken: '',
      });

      // Marcar e-mail como verificado (Google já verifica)
      await this.userRepository.updateEmailVerification(user.id);

      user.isEmailVerified = true;
    }

    // Gerar token JWT
    const token = JWTHelper.generate({
      userId: user.id,
      email: user.email,
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        isEmailVerified: user.isEmailVerified,
      },
      token,
    };
  }

  async verifyEmail(data: VerifyEmailDTO): Promise<{ message: string }> {
    // Buscar usuário pelo token
    const user = await this.userRepository.findByEmailVerifyToken(data.token);

    if (!user) {
      throw new Error('Token inválido ou expirado');
    }

    // Verificar se já está verificado
    if (user.isEmailVerified) {
      throw new Error('E-mail já verificado');
    }

    // Marcar e-mail como verificado
    await this.userRepository.updateEmailVerification(user.id);

    return {
      message: 'E-mail verificado com sucesso!',
    };
  }

  async resendVerificationEmail(email: string): Promise<{ message: string }> {
    // Buscar usuário
    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    // Verificar se já está verificado
    if (user.isEmailVerified) {
      throw new Error('E-mail já verificado');
    }

    // Gerar novo token
    const emailVerifyToken = TokenGenerator.generate();

    // Atualizar token no banco
    await this.userRepository.updateEmailVerifyToken(user.id, emailVerifyToken);

    // Enviar e-mail
    await EmailService.sendVerificationEmail(user.email, user.name, emailVerifyToken);

    return {
      message: 'E-mail de verificação reenviado com sucesso',
    };
  }

  async forgotPassword(data: ForgotPasswordDTO): Promise<{ message: string }> {
    // Buscar usuário
    const user = await this.userRepository.findByEmail(data.email);

    if (!user) {
      // Não revela se o e-mail existe (segurança)
      return {
        message:
          'Se o e-mail existir em nossa base, você receberá instruções para redefinir sua senha',
      };
    }

    // Verificar se é conta Google
    if (!user.password) {
      throw new Error('Esta conta usa login do Google e não possui senha');
    }

    // Gerar token de reset (expira em 1 hora)
    const resetToken = TokenGenerator.generate();
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hora

    // Salvar token no banco
    await this.userRepository.updateResetPasswordToken(user.id, resetToken, resetExpires);

    // Enviar e-mail
    try {
      await EmailService.sendPasswordResetEmail(user.email, user.name, resetToken);
    } catch (error) {
      console.error('Erro ao enviar e-mail de recuperação:', error);
      throw new Error('Erro ao enviar e-mail de recuperação. Tente novamente');
    }

    return {
      message:
        'Se o e-mail existir em nossa base, você receberá instruções para redefinir sua senha',
    };
  }

  async resetPassword(data: ResetPasswordDTO): Promise<{ message: string }> {
    // Buscar usuário pelo token
    const user = await this.userRepository.findByResetPasswordToken(data.token);

    if (!user) {
      throw new Error('Token inválido ou expirado');
    }

    // Verificar se token expirou
    if (!user.resetPasswordExpires || user.resetPasswordExpires < new Date()) {
      throw new Error('Token expirado. Solicite uma nova redefinição de senha');
    }

    // Hash da nova senha
    const hashedPassword = await PasswordHelper.hash(data.newPassword);

    // Atualizar senha
    await this.userRepository.updatePassword(user.id, hashedPassword);

    // Enviar e-mail de confirmação
    try {
      await EmailService.sendPasswordChangedEmail(user.email, user.name);
    } catch (error) {
      console.error('Erro ao enviar e-mail de confirmação:', error);
      // Não bloqueia a operação
    }

    return {
      message: 'Senha alterada com sucesso!',
    };
  }

  async getProfile(userId: string) {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      isEmailVerified: user.isEmailVerified,
      createdAt: user.createdAt,
    };
  }
}