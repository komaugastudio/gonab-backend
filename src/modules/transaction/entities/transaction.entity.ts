import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Wallet } from '../../wallet/entities/wallet.entity';

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  walletId: string;

  @Column({
    enum: [
      'topup',
      'transfer_out',
      'transfer_in',
      'payment',
      'ride',
      'food',
      'refund',
      'withdrawal',
      'cashback',
    ],
  })
  type: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  amount: number;

  @Column({ nullable: true })
  description: string;

  @Column({ enum: ['pending', 'success', 'failed', 'cancelled'], default: 'pending' })
  status: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  balanceBefore: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  balanceAfter: number;

  // For transfers
  @Column({ nullable: true })
  recipientUserId: string;

  @Column({ nullable: true })
  recipientBankName: string;

  @Column({ nullable: true })
  recipientBankAccount: string;

  @Column({ nullable: true })
  referenceNumber: string;

  @Column({ nullable: true })
  paymentMethod: string; // wallet, card, bank, va, ewallet

  @Column({ nullable: true })
  paymentGateway: string; // midtrans, stripe, etc

  @Column({ nullable: true })
  externalTransactionId: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  completedAt: Date;

  // Relations
  @ManyToOne(() => User, (user) => user.transactions)
  @JoinColumn()
  user: User;

  @ManyToOne(() => Wallet, (wallet) => wallet.transactions)
  @JoinColumn()
  wallet: Wallet;
}
