import { Controller, Get, Post, UseGuards, Request, Body } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FoodService } from './food.service';

@Controller('orders')
export class FoodController {
  constructor(private foodService: FoodService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'))
  async createOrder(@Request() req: any, @Body() dto: any) {
    const order = await this.foodService.createOrder({
      ...dto,
      userId: req.user.userId,
      status: 'pending',
    });
    return order;
  }

  @Get()
  @UseGuards(AuthGuard('jwt'))
  async getOrders(@Request() req: any) {
    return this.foodService.getOrdersByUserId(req.user.userId);
  }
}
