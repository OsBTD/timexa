import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats(userId: string) {
    // 1. Count Active Projects
    const activeProjects = await this.prisma.project.count({
      where: { status: 'ACTIVE' }
    });

    // 2. Count Active Resources (Users)
    const activeResources = await this.prisma.user.count({
      where: { status: 'ACTIVE', role: 'RESOURCE' }
    });

    // 3. Calculate "Revenue" (Approximation based on Hours * Rate)
    // We sum up all approved hours and multiply by the resource's rate
    // Note: This is a simplified calculation for the MVP
    const validatedTimesheets = await this.prisma.timesheetEntry.findMany({
      where: { 
        timesheet: { status: 'VALIDATED' } 
      },
      include: {
        project: {
          include: { 
            resources: true // We need this to find the rate
          }
        }
      }
    });

    let totalRevenue = 0;
    
    // Calculate total
    for (const entry of validatedTimesheets) {
       // Find the rate for the user who logged this entry
       // Note: In a real app, you'd store the 'snapshot' of the rate on the entry itself
       // For now, we look up the current rate on the project
       const timesheetOwnerId = (await this.prisma.timesheet.findUnique({
           where: { id: entry.timesheetId }
       }))?.userId;

       const resourceConfig = entry.project.resources.find(r => r.userId === timesheetOwnerId);
       const rate = Number(resourceConfig?.hourlyRate || 0);
       
       totalRevenue += Number(entry.hours) * rate;
    }

    return {
      activeProjects,
      activeResources,
      revenue: totalRevenue,
      //plus any stats we wanna add later of course
    };
  }
}