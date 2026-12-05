import { Global, Module } from '@nestjs/common';
import { CleanupJob } from './cleanup.job';
import { EmailOutboxWorker } from './email-outbox.worker';
import { EmailService } from './email.service';

@Global()
@Module({
  providers: [EmailService, EmailOutboxWorker, CleanupJob],
  exports: [EmailService],
})
export class EmailModule {}
