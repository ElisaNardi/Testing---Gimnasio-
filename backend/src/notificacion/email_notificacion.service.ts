import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import * as dotenv from 'dotenv';
import { join } from 'path';
import { TemplateService } from './email_template.service';
import { SendEmailDto } from './dto/send-email.dto';

@Injectable()
export class NotificacionService {
  private readonly transporter;
  private readonly logger = new Logger(NotificacionService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly templateService: TemplateService,
  ) {
    // Attempt to load local notificacion env if ConfigModule didn't already load it
    try {
      const envPath = join(process.cwd(), 'src', 'notificacion', '.env');
      dotenv.config({ path: envPath });
      this.logger.log(`Cargando variables de entorno de ${envPath}`);
    } catch (err) {
      // Non-fatal: proceed, configService may already have values
    }
    // Prefer values from ConfigService, fallback to process.env (useful in local scripts)
    const host = this.configService.get<string>('MAIL_HOST') ?? process.env.MAIL_HOST;
    const portRaw = this.configService.get<string | number>('MAIL_PORT') ?? process.env.MAIL_PORT;
    const port = typeof portRaw === 'string' ? parseInt(portRaw, 10) : (portRaw as number);
    const user = this.configService.get<string>('MAIL_USER') ?? process.env.MAIL_USER;
    const pass = this.configService.get<string>('MAIL_PASS') ?? process.env.MAIL_PASS;

    if (!host) {
      this.logger.error('MAIL_HOST no está configurado. El servicio SMTP usará valores por defecto (localhost), lo que probablemente provoque ECONNREFUSED. Revisa src/notificacion/.env o la configuración de entorno.');
    }

    this.logger.log(`Inicializando transportador SMTP host=${host ?? 'undefined'} port=${port ?? 'undefined'} user=${user ?? 'undefined'}`);

    this.transporter = nodemailer.createTransport({
      host: host as any,
      port: port || 587,
      secure: (port === 465),
      auth: user ? { user, pass } : undefined,
    });
  }

  // Método utilitario para verificar el transportador (útil en tests)
  async verifyTransport() {
    try {
      await this.transporter.verify();
      this.logger.log('Transportador SMTP verificado correctamente');
      return true;
    } catch (error) {
      this.logger.error('Error verificando transportador SMTP', error?.stack || String(error));
      throw error;
    }
  }

  async sendEmail(dto: SendEmailDto) {
    try {
      const htmlContent = this.templateService.renderTemplate(dto.template, dto.context);

      await this.transporter.sendMail({
        from: this.configService.get('MAIL_FROM'),
        to: dto.to,
        subject: dto.subject,
        html: htmlContent,
      });

      this.logger.log(`Email enviado a ${dto.to} con template ${dto.template}`);
      return { success: true, message: 'Correo enviado correctamente' };
    } catch (error) {
      // Loguear el error completo para diagnóstico
      this.logger.error(`Error al enviar email: ${error?.message || error}`, error?.stack || JSON.stringify(error));
      throw error;
    }
  }
}
