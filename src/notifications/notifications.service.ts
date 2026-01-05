import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  // Create a notification (Internal use mostly)
  async create(userId: string, title: string, message: string, type: string = 'INFO') {
    return this.prisma.notification.create({
      data: {
        userId,
        title,
        message,
        type
      }
    });
  }

  // Get my notifications
  async findAllByUser(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
  }

  // Mark as read
  async markAsRead(id: string) {
    return this.prisma.notification.update({
      where: { id },
      data: { isRead: true }
    });
  }
}