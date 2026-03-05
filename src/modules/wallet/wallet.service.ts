import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Wallet } from './entities/wallet.entity';
import { User } from '../user/entities/user.entity';

@Injectable()
export class WalletService {
  constructor(
    @InjectRepository(Wallet)
    private walletRepository: Repository<Wallet>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async getWalletByUserId(userId: string): Promise<Wallet> {
    let wallet = await this.walletRepository.findOne({
      where: { userId },
    });

    if (!wallet) {
      wallet = this.walletRepository.create({
        userId,
        balance: 150000, // Default initial balance
        balanceLocked: 0,
      });
      await this.walletRepository.save(wallet);
    }

    return wallet;
  }

  async getBalance(userId: string): Promise<{ balance: number; balanceLocked: number }> {
    const wallet = await this.getWalletByUserId(userId);
    return {
      balance: parseFloat(wallet.balance.toString()),
      balanceLocked: parseFloat(wallet.balanceLocked.toString()),
    };
  }

  async addBalance(userId: string, amount: number): Promise<Wallet> {
    const wallet = await this.getWalletByUserId(userId);

    if (amount <= 0) {
      throw new BadRequestException('Amount must be greater than 0');
    }

    wallet.balance = (parseFloat(wallet.balance.toString()) + amount).toString() as any;
    return this.walletRepository.save(wallet);
  }

  async deductBalance(userId: string, amount: number): Promise<Wallet> {
    const wallet = await this.getWalletByUserId(userId);

    if (parseFloat(wallet.balance.toString()) < amount) {
      throw new BadRequestException('Insufficient balance');
    }

    wallet.balance = (parseFloat(wallet.balance.toString()) - amount).toString() as any;
    return this.walletRepository.save(wallet);
  }

  async freezeBalance(userId: string, amount: number): Promise<Wallet> {
    const wallet = await this.getWalletByUserId(userId);
    const availableBalance = parseFloat(wallet.balance.toString()) - parseFloat(wallet.balanceLocked.toString());

    if (availableBalance < amount) {
      throw new BadRequestException('Insufficient available balance');
    }

    wallet.balanceLocked = (parseFloat(wallet.balanceLocked.toString()) + amount).toString() as any;
    return this.walletRepository.save(wallet);
  }

  async unfreezeBalance(userId: string, amount: number): Promise<Wallet> {
    const wallet = await this.getWalletByUserId(userId);

    if (parseFloat(wallet.balanceLocked.toString()) < amount) {
      throw new BadRequestException('Cannot unfreeze more than locked balance');
    }

    wallet.balanceLocked = (parseFloat(wallet.balanceLocked.toString()) - amount).toString() as any;
    return this.walletRepository.save(wallet);
  }

  async freezeAndDeduct(userId: string, amount: number): Promise<Wallet> {
    const wallet = await this.getWalletByUserId(userId);
    const availableBalance = parseFloat(wallet.balance.toString()) - parseFloat(wallet.balanceLocked.toString());

    if (availableBalance < amount) {
      throw new BadRequestException('Insufficient available balance');
    }

    wallet.balance = (parseFloat(wallet.balance.toString()) - amount).toString() as any;
    wallet.balanceLocked = (parseFloat(wallet.balanceLocked.toString()) + amount).toString() as any;
    return this.walletRepository.save(wallet);
  }

  async frozenToBalance(userId: string, amount: number): Promise<Wallet> {
    const wallet = await this.getWalletByUserId(userId);

    if (parseFloat(wallet.balanceLocked.toString()) < amount) {
      throw new BadRequestException('Cannot convert more than locked balance');
    }

    wallet.balanceLocked = (parseFloat(wallet.balanceLocked.toString()) - amount).toString() as any;
    return this.walletRepository.save(wallet);
  }

  async setPin(userId: string, pinHash: string): Promise<Wallet> {
    const wallet = await this.getWalletByUserId(userId);
    wallet.hasPin = true;
    wallet.pinHash = pinHash;
    return this.walletRepository.save(wallet);
  }

  async freezeWallet(userId: string, reason: string): Promise<Wallet> {
    const wallet = await this.getWalletByUserId(userId);
    wallet.isFrozen = true;
    wallet.frozenReason = reason;
    return this.walletRepository.save(wallet);
  }

  async unfreezeWallet(userId: string): Promise<Wallet> {
    const wallet = await this.getWalletByUserId(userId);
    wallet.isFrozen = false;
    wallet.frozenReason = null;
    return this.walletRepository.save(wallet);
  }
}
