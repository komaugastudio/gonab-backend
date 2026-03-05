import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RideService } from './ride.service';
import { RideController } from './ride.controller';
import { Ride, Driver } from './entities/ride.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Ride, Driver])],
  controllers: [RideController],
  providers: [RideService],
  exports: [RideService],
})
export class RideModule {}
