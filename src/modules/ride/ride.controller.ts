import { Controller, Get, Post, UseGuards, Request, Body } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RideService } from './ride.service';

class CreateRideDto {
  serviceType: string;
  pickupLocation: string;
  pickupLatitude: number;
  pickupLongitude: number;
  dropoffLocation: string;
  dropoffLatitude: number;
  dropoffLongitude: number;
  fare: number;
}

@Controller('rides')
export class RideController {
  constructor(private rideService: RideService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'))
  async createRide(@Request() req: any, @Body() dto: CreateRideDto) {
    const ride = await this.rideService.createRide({
      ...dto,
      userId: req.user.userId,
      status: 'scheduled',
    });
    return ride;
  }

  @Get()
  @UseGuards(AuthGuard('jwt'))
  async getRides(@Request() req: any) {
    return this.rideService.getRidesByUserId(req.user.userId);
  }
}
