import { Controller, Get, Post, Patch, Body, Param, Request, UseGuards } from '@nestjs/common';
import { TimesheetsService } from './timesheets.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('timesheets')
export class TimesheetsController {
  constructor(private readonly timesheetsService: TimesheetsService) {}

  @Post()
  create(@Request() req, @Body() body: any) {
    // We send the 'simple' data, the Service handles the complex logic
    return this.timesheetsService.logWork(req.user.userId, {
      date: body.date,
      hours: parseFloat(body.hours), // Ensure it's a number
      projectId: body.projectId,
      description: body.description,
    });
  }

  @Get()
  findAll(@Request() req) {
    return this.timesheetsService.findAllByUser(req.user.userId);
  }

  @Patch(':id/submit')
  submit(@Request() req, @Param('id') id: string) {
    return this.timesheetsService.submit(req.user.userId, id);
  }

  @Patch(':id/validate')
  validate(@Request() req, @Param('id') id: string) {
    // In a real app, you would check if req.user.role === 'ADMIN' here
    return this.timesheetsService.validate(req.user.userId, id);
  }

  @Patch(':id/reject')
  reject(@Request() req, @Param('id') id: string, @Body() body: { reason: string }) {
    return this.timesheetsService.reject(req.user.userId, id, body.reason);
  }
}