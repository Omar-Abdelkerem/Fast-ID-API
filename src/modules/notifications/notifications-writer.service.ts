import { Injectable } from '@nestjs/common';
import { notification_entity, notification_type, notifications } from '@prisma/client';
import { PrismaTx } from '../../database/transaction';
import { buildNotificationContent, NotificationTemplateParams } from './notification-templates';
import { NotificationsBroadcasterService } from './notifications-broadcaster.service';

export interface CreateNotificationParams {
  userId: string;
  type: notification_type;
  entityType: notification_entity;
  entityId: string;
  templateParams?: NotificationTemplateParams;
}

@Injectable()
export class NotificationsWriterService {
  constructor(private readonly broadcaster: NotificationsBroadcasterService) {}

  async createInTx(tx: PrismaTx, params: CreateNotificationParams): Promise<notifications> {
    const content = buildNotificationContent(params.type, params.templateParams);

    return tx.notifications.create({
      data: {
        user_id: params.userId,
        type: params.type,
        title: content.title,
        body: content.body,
        entity_type: params.entityType,
        entity_id: params.entityId,
      },
    });
  }

  publishAfterCommit(items: notifications[]): void {
    if (items.length === 0) {
      return;
    }
    this.broadcaster.publishNotifications(items);
  }
}
