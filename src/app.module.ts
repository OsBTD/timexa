import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module'; 
import { PrismaModule } from './prisma.module';
import { ProjectsModule } from './projects/projects.module'; 
import { TimesheetsModule } from './timesheets/timesheets.module'; 
import { ClientsModule } from './clients/clients.module'; 
import { NotificationsModule } from './notifications/notifications.module';
import { DashboardModule } from './dashboard/dashboard.module';
@Module({
  imports: [PrismaModule, AuthModule, UsersModule, ProjectsModule, TimesheetsModule, ClientsModule, NotificationsModule, DashboardModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}