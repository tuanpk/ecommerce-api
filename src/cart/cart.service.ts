// Application service — cart use cases (FR-001..FR-006).
// Subtotal computed in-memory to avoid N+1 (NFR-001); integer money (NFR-005).
import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartEntity } from './entities/cart.entity';
import { CartItemEntity } from './entities/cart-item.entity';
import { CartResponseDto } from './dto/cart-response.dto';
import { CART_SESSION_TTL_MS } from './cart.session';
import {
  CartItemNotFoundError,
  ProductNotFoundError,
  ProductOutOfStockError,
} from './cart.errors';
import {
  PRODUCT_CATALOG_PORT,
  ProductCatalogPort,
} from './ports/product-catalog.port';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartEntity)
    private readonly cartRepo: Repository<CartEntity>,
    @Inject(PRODUCT_CATALOG_PORT)
    private readonly catalog: ProductCatalogPort,
  ) {}

  // FR-001 — create-or-get active cart for a session (idempotent).
  async createOrGetCart(sessionId: string): Promise<CartResponseDto> {
    const cart = await this.getOrCreateActiveCart(sessionId);
    return this.toDto(cart);
  }

  // FR-005 — view cart; expired/unknown session yields fresh empty cart.
  async getCart(sessionId: string): Promise<CartResponseDto> {
    const cart = await this.getOrCreateActiveCart(sessionId);
    return this.toDto(cart);
  }

  // FR-001 + FR-002 — add item (create-or-increment).
  async addItem(
    sessionId: string,
    productId: string,
    quantity: number,
  ): Promise<CartResponseDto> {
    const product = await this.catalog.getProduct(productId);
    if (!product) {
      throw new ProductNotFoundError(productId); // FR-002 AC-2
    }
    if (!product.inStock) {
      throw new ProductOutOfStockError(productId);
    }

    const cart = await this.getOrCreateActiveCart(sessionId);
    const existing = cart.items.find((i) => i.productId === productId);

    if (existing) {
      existing.quantity += quantity; // FR-002 AC-1 (increment)
    } else {
      const item = this.cartRepo.manager.create(CartItemEntity, {
        cartId: cart.id,
        productId,
        quantity,
        unitPriceVnd: product.unitPriceVnd, // snapshot (Q2 pending)
      });
      cart.items.push(item);
    }

    const saved = await this.cartRepo.save(cart);
    return this.toDto(saved);
  }

  // FR-003 — update quantity; quantity=0 removes item (FR-004 equivalence).
  async updateItem(
    sessionId: string,
    itemId: string,
    quantity: number,
  ): Promise<CartResponseDto> {
    const cart = await this.getOrCreateActiveCart(sessionId);
    const item = cart.items.find((i) => i.id === itemId);
    if (!item) {
      throw new CartItemNotFoundError(itemId); // FR-003 AC-3
    }

    if (quantity === 0) {
      cart.items = cart.items.filter((i) => i.id !== itemId); // FR-003 AC-2
    } else {
      item.quantity = quantity; // FR-003 AC-1
    }

    const saved = await this.cartRepo.save(cart);
    return this.toDto(saved);
  }

  // FR-004 — remove a specific line item.
  async removeItem(
    sessionId: string,
    itemId: string,
  ): Promise<CartResponseDto> {
    const cart = await this.getOrCreateActiveCart(sessionId);
    const exists = cart.items.some((i) => i.id === itemId);
    if (!exists) {
      throw new CartItemNotFoundError(itemId); // FR-004 AC-2
    }
    cart.items = cart.items.filter((i) => i.id !== itemId);
    const saved = await this.cartRepo.save(cart);
    return this.toDto(saved);
  }

  // FR-006 — clear cart.
  async clearCart(sessionId: string): Promise<CartResponseDto> {
    const cart = await this.getOrCreateActiveCart(sessionId);
    cart.items = [];
    const saved = await this.cartRepo.save(cart);
    return this.toDto(saved);
  }

  // FR-001 + FR-007 — resolve active cart, treating expired carts as invalid.
  private async getOrCreateActiveCart(
    sessionId: string,
  ): Promise<CartEntity> {
    const existing = await this.cartRepo.findOne({
      where: { sessionId, status: 'active' },
    });

    if (existing && !this.isExpired(existing)) {
      return existing;
    }

    if (existing && this.isExpired(existing)) {
      existing.status = 'expired'; // FR-007 AC-1
      await this.cartRepo.save(existing);
    }

    const cart = this.cartRepo.create({
      sessionId,
      status: 'active',
      expiresAt: new Date(Date.now() + CART_SESSION_TTL_MS),
      items: [],
    });
    return this.cartRepo.save(cart); // FR-007 AC-2 -> new cart
  }

  private isExpired(cart: CartEntity): boolean {
    return !!cart.expiresAt && cart.expiresAt.getTime() <= Date.now();
  }

  private toDto(cart: CartEntity): CartResponseDto {
    const items = (cart.items ?? []).map((i) => ({
      id: i.id,
      productId: i.productId,
      quantity: i.quantity,
      unitPriceVnd: Number(i.unitPriceVnd),
      lineTotalVnd: Number(i.unitPriceVnd) * i.quantity,
    }));
    // Integer arithmetic only — no float (NFR-005).
    const subtotalVnd = items.reduce((acc, i) => acc + i.lineTotalVnd, 0);
    return { cartId: cart.id, items, subtotalVnd };
  }
}
