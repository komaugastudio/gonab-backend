import { Controller, Post, Get, UseGuards, Param, Body, Request, HttpException, HttpStatus } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PaymentService } from './payment.service';

class InitiatePaymentDto {
  amount: number;
  paymentType: string; // 'topup', 'payment', etc
  paymentMethod?: string; // 'card', 'va', 'ewallet', etc
}

@Controller('payment')
export class PaymentController {
  constructor(private paymentService: PaymentService) {}

  @Post('initiate')
  @UseGuards(AuthGuard('jwt'))
  async initiatePayment(@Request() req: any, @Body() dto: InitiatePaymentDto) {
    try {
      const result = await this.paymentService.initiatePayment(
        req.user.userId,
        dto.amount,
        dto.paymentType,
      );
      return result;
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to initiate payment',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get('status/:orderId')
  @UseGuards(AuthGuard('jwt'))
  async getPaymentStatus(@Param('orderId') orderId: string) {
    try {
      const status = await this.paymentService.checkPaymentStatus(orderId);
      return status;
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to get payment status',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('callback')
  async handleCallback(@Body() body: any) {
    try {
      // Midtrans webhook callback
      await this.paymentService.handlePaymentCallback(body.order_id);
      return { success: true };
    } catch (error) {
      console.error('Webhook error:', error);
      return { success: false, error: error.message };
    }
  }
}
