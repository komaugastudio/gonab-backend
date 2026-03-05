import { Controller, Get, Post, UseGuards, Request, Body, HttpException, HttpStatus } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { WalletService } from './wallet.service';

class SetPinDto {
  pin: string;
}

@Controller('wallet')
export class WalletController {
  constructor(private walletService: WalletService) {}

  @Get('balance')
  @UseGuards(AuthGuard('jwt'))
  async getBalance(@Request() req: any) {
    try {
      const balance = await this.walletService.getBalance(req.user.userId);
      return balance;
    } catch (error) {
      throw new HttpException('Failed to get balance', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('profile')
  @UseGuards(AuthGuard('jwt'))
  async getWallet(@Request() req: any) {
    try {
      const wallet = await this.walletService.getWalletByUserId(req.user.userId);
      return {
        id: wallet.id,
        userId: wallet.userId,
        balance: wallet.balance,
        balanceLocked: wallet.balanceLocked,
        isFrozen: wallet.isFrozen,
        hasPin: wallet.hasPin,
        createdAt: wallet.createdAt,
      };
    } catch (error) {
      throw new HttpException('Failed to get wallet', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post('set-pin')
  @UseGuards(AuthGuard('jwt'))
  async setPin(@Request() req: any, @Body() dto: SetPinDto) {
    try {
      const hash = Buffer.from(dto.pin).toString('base64');
      await this.walletService.setPin(req.user.userId, hash);
      return { message: 'PIN set successfully' };
    } catch (error) {
      throw new HttpException('Failed to set PIN', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
