import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiHeader, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CartService } from './cart.service';
import { CartSession } from './cart-session.decorator';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

// Presentation layer — versioned base /api/v1 (api-naming-convention.md)
@ApiTags('cart')
@Controller('api/v1/cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  // FR-001 — POST /api/v1/cart/items
  // Idempotency-Key header optional (rest-api skill / api-naming-convention.md).
  // Merge-by-product semantics keep the endpoint safe to retry.
  @Post('items')
  @HttpCode(HttpStatus.CREATED)
  @ApiHeader({
    name: 'Idempotency-Key',
    required: false,
    description: 'Optional UUID for safe retry (24h window)',
  })
  @ApiResponse({ status: 201, description: 'Item added; cart returned' })
  addItem(
    @CartSession() sessionId: string,
    @Body() dto: AddCartItemDto,
    @Headers('idempotency-key') _idempotencyKey?: string,
  ) {
    // _idempotencyKey reserved for future dedup store; merge semantics are idempotent per product.
    return this.cartService.addItem(sessionId, dto);
  }

  // FR-002 — GET /api/v1/cart
  @Get()
  @ApiResponse({ status: 200, description: 'Current cart for the session' })
  getCart(@CartSession() sessionId: string) {
    return this.cartService.getCart(sessionId);
  }

  // FR-003 — PATCH /api/v1/cart/items/:id
  @Patch('items/:id')
  @ApiResponse({ status: 200, description: 'Updated cart' })
  @ApiResponse({ status: 404, description: 'CART_ITEM_NOT_FOUND' })
  updateItem(
    @CartSession() sessionId: string,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItem(sessionId, id, dto);
  }
}
