import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as cookieParser from 'cookie-parser';
import * as request from 'supertest';
import { CartController } from '../../src/cart/cart.controller';
import { CartService } from '../../src/cart/cart.service';
import { HttpExceptionFilter } from '../../src/cart/http-exception.filter';

// Integration test for the endpoint boundary (coding-standard: integration test for main endpoint).
// Service is stubbed; focus is routing, validation, cookie issuance, and error envelope.
describe('CartController (e2e boundary)', () => {
  let app: INestApplication;

  const serviceStub = {
    // FR-001
    addItem: jest.fn(async () => ({
      cartId: 'cart-1',
      items: [
        {
          id: 'line-1',
          productId: '11111111-1111-4111-8111-111111111111',
          quantity: 2,
          unitPriceVnd: 100_000,
          lineTotalVnd: 200_000,
        },
      ],
      subtotalVnd: 200_000,
    })),
    // FR-002
    getCart: jest.fn(async () => ({
      cartId: 'cart-1',
      items: [],
      subtotalVnd: 0,
    })),
    // FR-003
    updateItem: jest.fn(async () => ({
      cartId: 'cart-1',
      items: [
        {
          id: 'line-1',
          productId: '11111111-1111-4111-8111-111111111111',
          quantity: 5,
          unitPriceVnd: 100_000,
          lineTotalVnd: 500_000,
        },
      ],
      subtotalVnd: 500_000,
    })),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [CartController],
      providers: [{ provide: CartService, useValue: serviceStub }],
    }).compile();

    app = moduleRef.createNestApplication();
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  // FR-001 — happy path + cart_session cookie issued
  it('POST /api/v1/cart/items → 201 and sets cart_session cookie', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/cart/items')
      .send({
        productId: '11111111-1111-4111-8111-111111111111',
        quantity: 2,
      })
      .expect(201);

    expect(res.body.subtotalVnd).toBe(200_000);
    const setCookie = res.headers['set-cookie'] as unknown as string[];
    expect(setCookie.join(';')).toContain('cart_session');
  });

  // FR-001 — validation error mapped to VALIDATION_ERROR envelope
  it('POST /api/v1/cart/items with invalid productId → 400 VALIDATION_ERROR', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/cart/items')
      .send({ productId: 'not-a-uuid', quantity: 2 })
      .expect(400);

    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.request_id).toBeDefined();
  });

  // FR-002 — view cart
  it('GET /api/v1/cart → 200 empty cart', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/cart')
      .expect(200);

    expect(res.body.items).toHaveLength(0);
    expect(res.body.subtotalVnd).toBe(0);
  });

  // FR-003 — update quantity
  it('PATCH /api/v1/cart/items/:id → 200 updated cart', async () => {
    const res = await request(app.getHttpServer())
      .patch('/api/v1/cart/items/22222222-2222-4222-8222-222222222222')
      .send({ quantity: 5 })
      .expect(200);

    expect(res.body.subtotalVnd).toBe(500_000);
  });

  // FR-003 — malformed item id → 400 (ParseUUIDPipe → VALIDATION_ERROR envelope)
  it('PATCH /api/v1/cart/items/:id with non-uuid id → 400', async () => {
    const res = await request(app.getHttpServer())
      .patch('/api/v1/cart/items/not-a-uuid')
      .send({ quantity: 5 })
      .expect(400);

    expect(res.body.error.request_id).toBeDefined();
  });
});
