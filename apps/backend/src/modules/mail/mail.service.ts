import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import * as ejs from 'ejs';
import { join } from 'path';
import { Reservation } from '../../entities/reservation.entity';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: nodemailer.Transporter;

  constructor(private readonly configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST') ?? 'localhost',
      port: this.configService.get<number>('SMTP_PORT') ?? 1025,
      secure: false,
    });
  }

  private async render(
    template: string,
    data: Record<string, unknown>,
  ): Promise<string> {
    const templatePath = join(__dirname, 'templates', `${template}.ejs`);
    return ejs.renderFile(templatePath, data);
  }

  async sendReservationConfirmation(reservation: Reservation) {
    if (!reservation.customer?.email) return;
    const html = await this.render('reservation-confirmation', { reservation });
    await this.safeSend({
      to: reservation.customer.email,
      subject: 'Confirmacion de reserva',
      html,
    });
  }

  async sendReservationCancellation(reservation: Reservation) {
    if (!reservation.customer?.email) return;
    const html = await this.render('reservation-cancellation', { reservation });
    await this.safeSend({
      to: reservation.customer.email,
      subject: 'Reserva cancelada',
      html,
    });
  }

  async sendReservationReminder(reservation: Reservation, hoursBefore: number) {
    if (!reservation.customer?.email) return;
    const html = await this.render('reservation-reminder', {
      reservation,
      hoursBefore,
    });
    await this.safeSend({
      to: reservation.customer.email,
      subject: `Recordatorio de reserva (${hoursBefore}h)`,
      html,
    });
  }

  private async safeSend(options: nodemailer.SendMailOptions) {
    try {
      await this.transporter.sendMail({
        from:
          this.configService.get<string>('MAIL_FROM') ?? 'reservas@example.com',
        ...options,
      });
    } catch (error) {
      this.logger.error('Error sending email', error as Error);
    }
  }
}
