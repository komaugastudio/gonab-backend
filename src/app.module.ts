import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as Joi from 'joi';

// Modules
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { WalletModule } from './modules/wallet/wallet.module';
import { PaymentModule } from './modules/payment/payment.module';
import { TransactionModule } from './modules/transaction/transaction.module';
import { RideModule } from './modules/ride/ride.module';
import { FoodModule } from './modules/food/food.module';
import { HealthModule } from './modules/health/health.module';

// Database entities
import { User } from './modules/user/entities/user.entity';
import { UserProfile } from './modules/user/entities/user-profile.entity';
import { Wallet } from './modules/wallet/entities/wallet.entity';
import { Transaction } from './modules/transaction/entities/transaction.entity';
import { Payment } from './modules/payment/entities/payment.entity';
import { Ride } from './modules/ride/entities/ride.entity';
import { Driver } from './modules/ride/entities/driver.entity';
import { Restaurant } from './modules/food/entities/restaurant.entity';
import { FoodItem } from './modules/food/entities/food-item.entity';
import { Order } from './modules/food/entities/order.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validationSchema: Joi.object({
        NODE_ENV: Joi.string()
          .valid('development', 'production', 'test')
          .default('development'),
        PORT: Joi.number().default(3000),
        DB_HOST: Joi.string().required(),
        DB_PORT: Joi.number().default(5432),
        DB_USERNAME: Joi.string().required(),
        DB_PASSWORD: Joi.string().required(),
        DB_NAME: Joi.string().required(),
        JWT_SECRET: Joi.string().required(),
        JWT_EXPIRATION: Joi.string().default('24h'),
        MIDTRANS_SERVER_KEY: Joi.string().required(),
        MIDTRANS_CLIENT_KEY: Joi.string().required(),
        MIDTRANS_ENVIRONMENT: Joi.string().valid('sandbox', 'production').default('sandbox'),
      }),
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST'),
        port: configService.get('DB_PORT'),
        username: configService.get('DB_USERNAME'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_NAME'),
        entities: [
          User,
          UserProfile,
          Wallet,
          Transaction,
          Payment,
          Ride,
          Driver,
          Restaurant,
          FoodItem,
          Order,
        ],
        synchronize: configService.get('DB_SYNCHRONIZE', true),
        logging: configService.get('DB_LOGGING', false),
      }),
    }),
    HealthModule,
    AuthModule,
    UserModule,
    WalletModule,
    PaymentModule,
    TransactionModule,
    RideModule,
    FoodModule,
  ],
})
export class AppModule {}
