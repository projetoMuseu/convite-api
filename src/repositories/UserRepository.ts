import prisma from '../config/database';
import { RegisterDTO } from '../entities/Auth';

export class UserRepository {
  async create(data: RegisterDTO & { password: string; emailVerifyToken: string }) {
    return await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: data.password,
        googleId: data.googleId || null,
        emailVerifyToken: data.emailVerifyToken,
        isEmailVerified: false,
      },
    });
  }

  async findByEmail(email: string) {
    return await prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(id: string) {
    return await prisma.user.findUnique({
      where: { id },
    });
  }

  async findByGoogleId(googleId: string) {
    return await prisma.user.findUnique({
      where: { googleId },
    });
  }

  async findByEmailVerifyToken(token: string) {
    return await prisma.user.findUnique({
      where: { emailVerifyToken: token },
    });
  }

  async findByResetPasswordToken(token: string) {
    return await prisma.user.findUnique({
      where: { resetPasswordToken: token },
    });
  }

  async updateEmailVerification(id: string) {
    return await prisma.user.update({
      where: { id },
      data: {
        isEmailVerified: true,
        emailVerifyToken: null,
      },
    });
  }

  async updateEmailVerifyToken(id: string, token: string) {
    return await prisma.user.update({
      where: { id },
      data: {
        emailVerifyToken: token,
      },
    });
  }

  async updateResetPasswordToken(id: string, token: string, expires: Date) {
    return await prisma.user.update({
      where: { id },
      data: {
        resetPasswordToken: token,
        resetPasswordExpires: expires,
      },
    });
  }

  async updatePassword(id: string, hashedPassword: string) {
    return await prisma.user.update({
      where: { id },
      data: {
        password: hashedPassword,
        resetPasswordToken: null,
        resetPasswordExpires: null,
      },
    });
  }
}