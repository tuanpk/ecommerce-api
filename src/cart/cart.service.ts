import { Injectable, NotFoundException } from '@nestjs/common';
import { CartRepository } from './cart.repository';
import { ProductPricePort } from './product-price.port';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { CartResponse } from './dto/cart-response.dto';
import { CartEntity } from './entities/cart.entity';
import { CartItemEntity } from './entities/cart-item.entity';

// Application layer — CartApplicationService (component map)
@Injectable()
export class CartService {
  constructor(
    private readonly cartRepo: CartRepository,
    private readonly priceProvider: ProductPricePort,
  ) {}

  private async resolveCart(sessionId: string): Promise<CartEntity> {
    const existing = await this.cartRepo.findBySession(sessionId);
    if (existing) return existing;
    return this.cartRepo.createForSession(sessionId);
  }

  private toResponse(cart: CartEntity): CartResponse {
    const items = (cart.items ?? []).map((i) => ({
      id: i.id,
      productId: i.productId,
      quantity: i.quantity,
      unitPriceVnd: Number(i.unitPriceVnd),
      lineTotalVnd: i.quantity * Number(i.unitPriceVnd),
    }));
    const subtotalVnd = items.reduce((sum, i) => sum + i.lineTotalVnd, 0);
    return { cartId: cart.id, items, subtotalVnd };
  }

  // FR-001 — Add to cart (idempotent per product: merge quantity)
  async addItem(sessionId: string, dto: AddCartItemDto): Promise<CartResponse> {
    const cart = await this.resolveCart(sessionId);
    const quantity = dto.quantity ?? 1;
    const existing = (cart.items ?? []).find(
      (i) => i.productId === dto.productId,
    );

    if (existing) {
      existing.quantity += quantity;
    } else {
      const unitPriceVnd = await this.priceProvider.getUnitPriceVnd(
        dto.productId,
      );
      const item = new CartItemEntity();
      item.cart = cart;
      item.productId = dto.productId;
      item.quantity = quantity;
      item.unitPriceVnd = unitPriceVnd;
      cart.items = [...(cart.items ?? []), item];
    }

    const saved = await this.cartRepo.save(cart);
    return this.toResponse(saved);
  }

  // FR-002 — View cart
  async getCart(sessionId: string): Promise<CartResponse> {
    const cart = await this.resolveCart(sessionId);
    return this.toResponse(cart);
  }

  // FR-003 — Update quantity
  async updateItem(
    sessionId: string,
    itemId: string,
    dto: UpdateCartItemDto,
  ): Promise<CartResponse> {
    const cart = await this.resolveCart(sessionId);
    const item = await this.cartRepo.findItem(cart.id, itemId);
    if (!item) {
      throw new NotFoundException({
        error: {
          code: 'CART_ITEM_NOT_FOUND',
          message: 'Cart item not found',
        },
      });
    }
    item.quantity = dto.quantity;
    await this.cartRepo.saveItem(item);

    const refreshed = await this.resolveCart(sessionId);
    return this.toResponse(refreshed);
  }
}
