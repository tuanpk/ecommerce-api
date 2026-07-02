import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartEntity } from './entities/cart.entity';
import { CartItemEntity } from './entities/cart-item.entity';

// Infrastructure layer — persistence for CartAggregate
@Injectable()
export class CartRepository {
  constructor(
    @InjectRepository(CartEntity)
    private readonly cartRepo: Repository<CartEntity>,
    @InjectRepository(CartItemEntity)
    private readonly itemRepo: Repository<CartItemEntity>,
  ) {}

  async findBySession(sessionId: string): Promise<CartEntity | null> {
    return this.cartRepo.findOne({ where: { sessionId } });
  }

  async createForSession(sessionId: string): Promise<CartEntity> {
    const cart = this.cartRepo.create({ sessionId, items: [] });
    return this.cartRepo.save(cart);
  }

  async save(cart: CartEntity): Promise<CartEntity> {
    return this.cartRepo.save(cart);
  }

  async findItem(
    cartId: string,
    itemId: string,
  ): Promise<CartItemEntity | null> {
    return this.itemRepo.findOne({
      where: { id: itemId, cart: { id: cartId } },
      relations: ['cart'],
    });
  }

  async saveItem(item: CartItemEntity): Promise<CartItemEntity> {
    return this.itemRepo.save(item);
  }
}
