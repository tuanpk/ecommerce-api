import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CartController } from './cart.controller';
import { CartService } from './cart.service';
import { CartRepository } from './cart.repository';
import { CartEntity } from './entities/cart.entity';
import { CartItemEntity } from './entities/cart-item.entity';
import { ProductPricePort } from './product-price.port';
import { ProductPriceAdapter } from './product-price.adapter';

@Module({
  imports: [TypeOrmModule.forFeature([CartEntity, CartItemEntity])],
  controllers: [CartController],
  providers: [
    CartService,
    CartRepository,
    { provide: ProductPricePort, useClass: ProductPriceAdapter },
  ],
  exports: [CartService],
})
export class CartModule {}
