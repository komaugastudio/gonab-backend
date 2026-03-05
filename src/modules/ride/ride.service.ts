import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ride } from './entities/ride.entity';

@Injectable()
export class RideService {
  constructor(
    @InjectRepository(Ride)
    private rideRepository: Repository<Ride>,
  ) {}

  async createRide(rideData: Partial<Ride>): Promise<Ride> {
    const ride = this.rideRepository.create(rideData);
    return this.rideRepository.save(ride);
  }

  async getRideById(rideId: string): Promise<Ride> {
    return this.rideRepository.findOne({
      where: { id: rideId },
    });
  }

  async getRidesByUserId(userId: string, limit: number = 10): Promise<Ride[]> {
    return this.rideRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
