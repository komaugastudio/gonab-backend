import { Controller, Get, UseGuards, Request, Query, HttpException, HttpStatus } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TransactionService } from './transaction.service';

@Controller('transactions')
export class TransactionController {
  constructor(private transactionService: TransactionService) {}

  @Get()
  @UseGuards(AuthGuard('jwt'))
  async getTransactions(
    @Request() req: any,
    @Query('limit') limit: string = '20',
    @Query('offset') offset: string = '0',
  ) {
    try {
      const result = await this.transactionService.getTransactionsByUserId(
        req.user.userId,
        parseInt(limit),
        parseInt(offset),
      );
      return result;
    } catch (error) {
      throw new HttpException(
        'Failed to get transactions',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'))
  async getTransactionById(@Param('id') id: string) {
    try {
      const transaction = await this.transactionService.getTransactionById(id);
      if (!transaction) {
        throw new HttpException('Transaction not found', HttpStatus.NOT_FOUND);
      }
      return transaction;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}

import { Param } from '@nestjs/common';
