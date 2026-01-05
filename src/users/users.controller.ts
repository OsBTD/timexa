import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
// CHANGE THIS LINE:
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'; 

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getProfile(@Request() req) {
    return this.usersService.findOne(req.user.userId);
  }
}