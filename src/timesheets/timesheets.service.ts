import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class TimesheetsService {
constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService 
  ) {}

  async logWork(userId: string, dto: { date: string; hours: number; projectId: string; description?: string }) {
    const entryDate = new Date(dto.date);
    
    // Calculate Monday (Start) and Sunday (End) of the week for this date
    const day = entryDate.getDay(); // 0 is Sunday
    const diffToMonday = entryDate.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    
    const weekStart = new Date(entryDate);
    weekStart.setDate(diffToMonday);
    weekStart.setHours(0, 0, 0, 0);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    // Step 1: Find or Create the "Folder" (Timesheet) for this week
    let timesheet = await this.prisma.timesheet.findFirst({
      where: {
        userId: userId,
        startDate: weekStart,
      }
    });

    if (!timesheet) {
      timesheet = await this.prisma.timesheet.create({
        data: {
          userId: userId,
          startDate: weekStart,
          endDate: weekEnd,
          status: 'DRAFT'
        }
      });
    }

    // Step 2: Add the "File" (Entry) to the folder
    return this.prisma.timesheetEntry.create({
      data: {
        timesheetId: timesheet.id,
        projectId: dto.projectId,
        entryDate: entryDate,
        hours: dto.hours, // Prisma handles the Decimal conversion automatically
        comment: dto.description
      },
      include: {
        project: true // Return the project name so the UI looks nice immediately
      }
    });
  }

  async findAllByUser(userId: string) {
    return this.prisma.timesheet.findMany({
      where: { userId },
      include: {
        // We include the entries AND the project details inside them
        entries: {
          include: {
            project: {
              include: { client: true } // We can even see the Client name!
            }
          },
          orderBy: { entryDate: 'desc' }
        }
      },
      orderBy: { startDate: 'desc' },
    });
  }

  async submit(userId: string, timesheetId: string) {
    // We check 'count' to ensure the timesheet actually belongs to this user
    // and is currently a DRAFT.
    const timesheet = await this.prisma.timesheet.findFirst({
      where: { id: timesheetId, userId, status: 'DRAFT' }
    });

    if (!timesheet) {
      throw new Error('Timesheet not found or already submitted');
    }

    return this.prisma.timesheet.update({
      where: { id: timesheetId },
      data: { 
        status: 'SUBMITTED',
        submittedAt: new Date()
      }
    });
  }

async validate(validatorId: string, timesheetId: string) {
    const timesheet = await this.prisma.timesheet.update({
      where: { id: timesheetId },
      data: { 
        status: 'VALIDATED',
        validatorId: validatorId,
        validatedAt: new Date()
      }
    });

    // Notify the user
    await this.notificationsService.create(
      timesheet.userId, 
      'Timesheet Approved', 
      'Your timesheet has been validated by the manager.',
      'SUCCESS'
    );

    return timesheet;
  }

  async reject(validatorId: string, timesheetId: string, reason: string) {
    const timesheet = await this.prisma.timesheet.update({
      where: { id: timesheetId },
      data: { 
        status: 'REJECTED',
        validatorId: validatorId,
        rejectionReason: reason
      }
    });

    // Notify the user
    await this.notificationsService.create(
      timesheet.userId, 
      'Timesheet Rejected', 
      `Reason: ${reason}`,
      'ERROR'
    );

    return timesheet;
  }
}