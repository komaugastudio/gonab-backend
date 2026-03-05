import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('rides')
export class Ride {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column({ nullable: true })
  driverId: string;

  @Column()
  serviceType: string; // gonabride, gonabcar

  @Column()
  pickupLocation: string;

  @Column({ type: 'float' })
  pickupLatitude: number;

  @Column({ type: 'float' })
  pickupLongitude: number;

  @Column()
  dropoffLocation: string;

  @Column({ type: 'float' })
  dropoffLatitude: number;

  @Column({ type: 'float' })
  dropoffLongitude: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  fare: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  discount: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  totalPrice: number;

  @Column({ default: 1 })
  passengerCount: number;

  @Column({ default: false })
  isShareRide: boolean;

  @Column({ enum: ['scheduled', 'pickup', 'inprogress', 'completed', 'cancelled'], default: 'scheduled' })
  status: string;

  @Column({ nullable: true })
  scheduledTime: Date;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  completedAt: Date;

  @Column({ nullable: true })
  cancelledAt: Date;

  @Column({ nullable: true })
  cancelledBy: string; // user or driver
}

@Entity('drivers')
export class Driver {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column({ enum: ['approved', 'pending', 'rejected', 'suspended'], default: 'pending' })
  status: string;

  @Column()
  vehicleType: string; // motorcycle, car

  @Column()
  vehiclePlate: string;

  @Column({ nullable: true })
  vehicleBrand: string;

  @Column({ nullable: true })
  vehicleColor: string;

  @Column({ default: false })
  isOnline: boolean;

  @Column({ type: 'float', nullable: true })
  currentLatitude: number;

  @Column({ type: 'float', nullable: true })
  currentLongitude: number;

  @Column({ type: 'decimal', precision: 3, scale: 1, default: 0 })
  rating: number;

  @Column({ default: 0 })
  totalRides: number;

  @Column({ nullable: true })
  licensePhotoUrl: string;

  @Column({ nullable: true })
  vehiclePhotoUrl: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
