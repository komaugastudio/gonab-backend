import { Controller, Get, Put, UseGuards, Request, Body, HttpException, HttpStatus } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UserService } from './user.service';

class UpdateProfileDto {
  firstName?: string;
  lastName?: string;
  email?: string;
  profilePhotoUrl?: string;
  address?: string;
  city?: string;
}

@Controller('users')
export class UserController {
  constructor(private userService: UserService) {}

  @Get('profile')
  @UseGuards(AuthGuard('jwt'))
  async getProfile(@Request() req: any) {
    try {
      const user = await this.userService.getUserById(req.user.userId);
      return {
        id: user.id,
        phoneNumber: user.phoneNumber,
        email: user.email,
        role: user.role,
        profile: user.profile,
      };
    } catch (error) {
      throw new HttpException('Failed to get profile', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put('profile')
  @UseGuards(AuthGuard('jwt'))
  async updateProfile(@Request() req: any, @Body() dto: UpdateProfileDto) {
    try {
      const profile = await this.userService.updateProfile(req.user.userId, dto);
      return profile;
    } catch (error) {
      throw new HttpException('Failed to update profile', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
