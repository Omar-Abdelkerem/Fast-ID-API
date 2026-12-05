import { Global, Module } from '@nestjs/common';
import { NotificationsBroadcasterService } from './notifications-broadcaster.service';
import { NotificationsWriterService } from './notifications-writer.service';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';

@Global()
@Module({
  controllers: [NotificationsController],
  providers: [NotificationsService, NotificationsBroadcasterService, NotificationsWriterService],
  exports: [NotificationsService, NotificationsBroadcasterService, NotificationsWriterService],
})
export class NotificationsModule {}
