import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FoodService } from './food.service';
import { FoodController } from './food.controller';
import { Restaurant, FoodItem, Order } from './entities/food-item.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Restaurant, FoodItem, Order])],
  controllers: [FoodController],
  providers: [FoodService],
  exports: [FoodService],
})
export class FoodModule {}
