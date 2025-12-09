import { transporter } from '../config/email';

const EMAIL_FROM = process.env.EMAIL_FROM || 'noreply@eventinvitation.com';
const EMAIL_FROM_NAME = process.env.EMAIL_FROM_NAME || 'Event Invitation System';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

export class EmailService {
  /**
   * Enviar e-mail de verificação de conta
   */
  static async sendVerificationEmail(email: string, name: string, token: string): Promise<void> {
    const verificationUrl = `${FRONTEND_URL}/auth/verify-email?token=${token}`;

    const mailOptions = {
      from: `"${EMAIL_FROM_NAME}" <${EMAIL_FROM}>`,
      to: email,
      subject: 'Verificação de E-mail - Event Invitation',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; padding: 15px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Bem-vindo ao Event Invitation!</h1>
            </div>
            <div class="content">
              <p>Olá, <strong>${name}</strong>!</p>
              <p>Obrigado por se cadastrar no Event Invitation System.</p>
              <p>Para ativar sua conta, por favor clique no botão abaixo:</p>
              <div style="text-align: center;">
                <a href="${verificationUrl}" class="button">Verificar E-mail</a>
              </div>
              <p>Ou copie e cole este link no seu navegador:</p>
              <p style="word-break: break-all; background: white; padding: 10px; border-radius: 5px;">
                ${verificationUrl}
              </p>
              <p><strong>Este link expira em 24 horas.</strong></p>
              <p>Se você não se cadastrou, ignore este e-mail.</p>
            </div>
            <div class="footer">
              <p>Event Invitation System © ${new Date().getFullYear()}</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await transporter.sendMail(mailOptions);
  }

  /**
   * Enviar e-mail de recuperação de senha
   */
  static async sendPasswordResetEmail(
    email: string,
    name: string,
    token: string
  ): Promise<void> {
    const resetUrl = `${FRONTEND_URL}/auth/reset-password?token=${token}`;

    const mailOptions = {
      from: `"${EMAIL_FROM_NAME}" <${EMAIL_FROM}>`,
      to: email,
      subject: 'Recuperação de Senha - Event Invitation',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; padding: 15px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .alert { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 5px; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Recuperação de Senha</h1>
            </div>
            <div class="content">
              <p>Olá, <strong>${name}</strong>!</p>
              <p>Recebemos uma solicitação para redefinir a senha da sua conta.</p>
              <p>Clique no botão abaixo para criar uma nova senha:</p>
              <div style="text-align: center;">
                <a href="${resetUrl}" class="button">Redefinir Senha</a>
              </div>
              <p>Ou copie e cole este link no seu navegador:</p>
              <p style="word-break: break-all; background: white; padding: 10px; border-radius: 5px;">
                ${resetUrl}
              </p>
              <div class="alert">
                <strong>⚠️ Importante:</strong>
                <ul style="margin: 10px 0; padding-left: 20px;">
                  <li>Este link expira em <strong>1 hora</strong></li>
                  <li>Se você não solicitou a redefinição, ignore este e-mail</li>
                  <li>Sua senha atual permanece válida até você criar uma nova</li>
                </ul>
              </div>
            </div>
            <div class="footer">
              <p>Event Invitation System © ${new Date().getFullYear()}</p>
              <p>Este é um e-mail automático, por favor não responda.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await transporter.sendMail(mailOptions);
  }

  /**
   * Enviar e-mail de confirmação de alteração de senha
   */
  static async sendPasswordChangedEmail(email: string, name: string): Promise<void> {
    const mailOptions = {
      from: `"${EMAIL_FROM_NAME}" <${EMAIL_FROM}>`,
      to: email,
      subject: 'Senha Alterada com Sucesso - Event Invitation',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .success { background: #d4edda; border-left: 4px solid #28a745; padding: 15px; margin: 20px 0; border-radius: 5px; color: #155724; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✅ Senha Alterada</h1>
            </div>
            <div class="content">
              <p>Olá, <strong>${name}</strong>!</p>
              <div class="success">
                <strong>✓ Sua senha foi alterada com sucesso!</strong>
              </div>
              <p>Se você não realizou esta alteração, entre em contato conosco imediatamente.</p>
              <p>Para sua segurança, recomendamos:</p>
              <ul>
                <li>Usar senhas fortes e únicas</li>
                <li>Não compartilhar sua senha com ninguém</li>
                <li>Alterar sua senha regularmente</li>
              </ul>
            </div>
            <div class="footer">
              <p>Event Invitation System © ${new Date().getFullYear()}</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await transporter.sendMail(mailOptions);
  }
}