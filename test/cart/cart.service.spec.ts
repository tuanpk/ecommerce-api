import { NotFoundException } from '@nestjs/common';
import { CartService } from '../../src/cart/cart.service';
import { CartRepository } from '../../src/cart/cart.repository';
import { ProductPricePort } from '../../src/cart/product-price.port';
import { CartEntity } from '../../src/cart/entities/cart.entity';
import { CartItemEntity } from '../../src/cart/entities/cart-item.entity';

// Unit tests for application layer (business logic) — service layer minimum
describe('CartService', () => {
  let service: CartService;
  let cart: CartEntity;

  const priceProvider: ProductPricePort = {
    getUnitPriceVnd: jest.fn().mockResolvedValue(100_000),
  };

  const repo: Partial<CartRepository> = {
    findBySession: jest.fn(async () => cart),
    createForSession: jest.fn(async () => cart),
    save: jest.fn(async (c: CartEntity) => c),
    findItem: jest.fn(async (_cartId: string, itemId: string) => {
      return cart.items.find((i) => i.id === itemId) ?? null;
    }),
    saveItem: jest.fn(async (i: CartItemEntity) => i),
  };

  beforeEach(() => {
    cart = { id: 'cart-1', sessionId: 's1', items: [] } as CartEntity;
    service = new CartService(
      repo as CartRepository,
      priceProvider as ProductPricePort,
    );
    jest.clearAllMocks();
  });

  // FR-001
  it('adds a new item and computes subtotal', async () => {
    const res = await service.addItem('s1', {
      productId: 'p1',
      quantity: 2,
    });
    expect(res.items).toHaveLength(1);
    expect(res.items[0].lineTotalVnd).toBe(200_000);
    expect(res.subtotalVnd).toBe(200_000);
  });

  // FR-001 — idempotent merge for same product
  it('merges quantity when the same product is added twice', async () => {
    await service.addItem('s1', { productId: 'p1', quantity: 1 });
    const res = await service.addItem('s1', { productId: 'p1', quantity: 2 });
    expect(res.items).toHaveLength(1);
    expect(res.items[0].quantity).toBe(3);
    expect(res.subtotalVnd).toBe(300_000);
  });

  // FR-001 — default quantity = 1
  it('defaults quantity to 1 when omitted', async () => {
    const res = await service.addItem('s1', { productId: 'p1' });
    expect(res.items[0].quantity).toBe(1);
  });

  // FR-002
  it('returns an empty cart with zero subtotal', async () => {
    const res = await service.getCart('s1');
    expect(res.items).toHaveLength(0);
    expect(res.subtotalVnd).toBe(0);
  });

  // FR-003
  it('updates quantity of an existing item', async () => {
    cart.items = [
      {
        id: 'line-1',
        productId: 'p1',
        quantity: 1,
        unitPriceVnd: 100_000,
      } as CartItemEntity,
    ];
    const res = await service.updateItem('s1', 'line-1', { quantity: 5 });
    const updated = res.items.find((i) => i.id === 'line-1');
    expect(updated?.quantity).toBe(5);
    expect(updated?.lineTotalVnd).toBe(500_000);
  });

  // FR-003 — error path
  it('throws CART_ITEM_NOT_FOUND for unknown item', async () => {
    await expect(
      service.updateItem('s1', 'missing', { quantity: 2 }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
