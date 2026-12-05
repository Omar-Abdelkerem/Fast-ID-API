import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class CleanupJob {
  private readonly logger = new Logger(CleanupJob.name);

  constructor(private readonly prisma: PrismaService) {}

  @Cron('0 0 3 * * *', { timeZone: 'Africa/Cairo' })
  async scheduledCleanup(): Promise<void> {
    try {
      const deletedResetTokens = await this.prisma.$executeRaw`
        DELETE FROM password_reset_tokens
        WHERE (used_at IS NOT NULL AND used_at < now() - interval '7 days')
           OR expires_at < now() - interval '7 days'
      `;

      const deletedSentEmails = await this.prisma.$executeRaw`
        DELETE FROM email_outbox
        WHERE status = 'SENT'
          AND sent_at < now() - interval '30 days'
      `;

      this.logger.log({
        msg: 'Daily cleanup completed',
        deletedResetTokens,
        deletedSentEmails,
      });
    } catch (error) {
      this.logger.error('Daily cleanup failed', error instanceof Error ? error.stack : undefined);
    }
  }
}
