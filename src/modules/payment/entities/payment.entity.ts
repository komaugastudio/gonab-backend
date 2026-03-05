import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column({ nullable: true })
  transactionId: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  amount: number;

  @Column()
  paymentMethod: string; // card, va, ewallet, bank_transfer

  @Column({ nullable: true })
  paymentType: string; // topup, payment, etc

  @Column({
    enum: ['pending', 'processing', 'success', 'failed', 'expired', 'cancelled'],
    default: 'pending',
  })
  status: string;

  @Column()
  externalTransactionId: string; // Midtrans transaction ID

  @Column({ nullable: true })
  redirectUrl: string;

  @Column({ nullable: true })
  snapToken: string;

  @Column({ type: 'jsonb', nullable: true })
  paymentDetails: Record<string, any>; // Bank details, card info, etc

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @Column({ nullable: true })
  failureReason: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  completedAt: Date;

  @Column({ nullable: true })
  expiryAt: Date;
}
