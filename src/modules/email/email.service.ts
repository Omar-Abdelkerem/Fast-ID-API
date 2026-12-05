import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { email_template, language_code, Prisma } from '@prisma/client';
import { Resend } from 'resend';
import { PrismaTx } from '../../database/transaction';
import { RenderedEmail } from './email-templates';

export interface EnqueueEmailParams {
  toEmail: string;
  toUserId?: string | null;
  template: email_template;
  language: language_code;
  payload?: Prisma.InputJsonObject;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly driver: string;
  private readonly fromAddress: string;
  private readonly resend: Resend | null;

  constructor(private readonly configService: ConfigService) {
    this.driver = this.configService.get<string>('EMAIL_DRIVER', 'log');
    this.fromAddress = this.configService.get<string>('EMAIL_FROM', '');
    const apiKey = this.configService.get<string>('EMAIL_PROVIDER_API_KEY');
    this.resend = this.driver === 'resend' && apiKey ? new Resend(apiKey) : null;
  }

  async enqueueInTx(tx: PrismaTx, params: EnqueueEmailParams): Promise<void> {
    await tx.email_outbox.create({
      data: {
        to_email: params.toEmail,
        to_user_id: params.toUserId ?? null,
        template: params.template,
        language: params.language,
        payload: params.payload ?? {},
        status: 'PENDING',
      },
    });
  }

  async sendRendered(email: RenderedEmail): Promise<void> {
    if (this.driver === 'resend') {
      if (!this.resend || !this.fromAddress) {
        throw new Error('Resend email provider is not configured.');
      }
      const result = await this.resend.emails.send({
        from: this.fromAddress,
        to: [email.to],
        subject: email.subject,
        text: email.text,
      });
      if (result.error) {
        throw new Error(result.error.message || 'Resend API returned an error.');
      }
      return;
    }

    this.logger.log({
      msg: 'Email dispatched (log driver)',
      template: email.template,
      language: email.language,
      subject: email.subject,
    });
  }
}
