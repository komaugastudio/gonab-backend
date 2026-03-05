import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Payment } from './entities/payment.entity';
import { WalletService } from '../wallet/wallet.service';
import { TransactionService } from '../transaction/transaction.service';
import * as snap from 'midtrans-client';

@Injectable()
export class PaymentService {
  private snapClient: snap.Snap;

  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    private walletService: WalletService,
    private transactionService: TransactionService,
    private configService: ConfigService,
  ) {
    this.snapClient = new snap.Snap({
      isProduction: this.configService.get('MIDTRANS_ENVIRONMENT') === 'production',
      serverKey: this.configService.get('MIDTRANS_SERVER_KEY'),
      clientKey: this.configService.get('MIDTRANS_CLIENT_KEY'),
    });
  }

  async initiatePayment(
    userId: string,
    amount: number,
    paymentType: string,
  ): Promise<{ redirectUrl: string; token: string; orderId: string }> {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be greater than 0');
    }

    const orderId = `${paymentType}-${userId}-${Date.now()}`;
    const expiryTime = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    try {
      const transaction = {
        transaction_details: {
          order_id: orderId,
          gross_amount: Math.round(amount),
        },
        customer_details: {
          first_name: userId,
        },
        expiry: {
          unit: 'minute',
          length: 30,
        },
      };

      const response = await this.snapClient.createTransaction(transaction);

      const payment = this.paymentRepository.create({
        userId,
        amount: amount,
        paymentType,
        externalTransactionId: orderId,
        snapToken: response.token,
        redirectUrl: response.redirect_url,
        status: 'pending',
        expiryAt: expiryTime,
      });

      await this.paymentRepository.save(payment);

      return {
        redirectUrl: response.redirect_url,
        token: response.token,
        orderId: orderId,
      };
    } catch (error) {
      console.error('Midtrans payment initiation error:', error);
      throw new BadRequestException('Failed to initiate payment');
    }
  }

  async handlePaymentCallback(orderId: string): Promise<boolean> {
    try {
      const status = await this.snapClient.transaction.status(orderId);

      const payment = await this.paymentRepository.findOne({
        where: { externalTransactionId: orderId },
      });

      if (!payment) {
        throw new NotFoundException('Payment not found');
      }

      if (status.transaction_status === 'settlement' || status.transaction_status === 'capture') {
        payment.status = 'success';
        payment.completedAt = new Date();

        // Add balance to wallet
        await this.walletService.addBalance(payment.userId, payment.amount);

        // Create transaction record
        const wallet = await this.walletService.getWalletByUserId(payment.userId);
        await this.transactionService.createTransaction({
          userId: payment.userId,
          walletId: wallet.id,
          type: 'topup',
          amount: payment.amount,
          description: `Top Up GonabPay via ${payment.paymentMethod}`,
          status: 'success',
          paymentMethod: payment.paymentMethod,
          paymentGateway: 'midtrans',
          externalTransactionId: orderId,
        });

        await this.paymentRepository.save(payment);
        return true;
      } else if (
        status.transaction_status === 'pending' ||
        status.transaction_status === 'authorize'
      ) {
        payment.status = 'processing';
        await this.paymentRepository.save(payment);
        return false;
      } else if (status.transaction_status === 'deny' || status.transaction_status === 'cancel' ||
        status.transaction_status === 'expire'
      ) {
        payment.status = 'failed';
        payment.failureReason = status.transaction_status;
        await this.paymentRepository.save(payment);
      }

      return false;
    } catch (error) {
      console.error('Payment callback error:', error);
      throw new BadRequestException('Failed to process payment callback');
    }
  }

  async checkPaymentStatus(orderId: string): Promise<any> {
    try {
      const payment = await this.paymentRepository.findOne({
        where: { externalTransactionId: orderId },
      });

      if (!payment) {
        throw new NotFoundException('Payment not found');
      }

      const status = await this.snapClient.transaction.status(orderId);

      return {
        transactionId: orderId,
        amount: payment.amount,
        status: payment.status,
        paymentStatus: status.transaction_status,
        createdAt: payment.createdAt,
        completedAt: payment.completedAt,
      };
    } catch (error) {
      console.error('Check payment status error:', error);
      throw new BadRequestException('Failed to check payment status');
    }
  }
}
