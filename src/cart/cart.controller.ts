import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { CartSession } from './cart-session.decorator';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

// Presentation layer — versioned base /api/v1 (api-naming-convention.md)
@Controller('api/v1/cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  // FR-001 — POST /api/v1/cart/items
  @Post('items')
  @HttpCode(HttpStatus.CREATED)
  addItem(@CartSession() sessionId: string, @Body() dto: AddCartItemDto) {
    return this.cartService.addItem(sessionId, dto);
  }

  // FR-002 — GET /api/v1/cart
  @Get()
  getCart(@CartSession() sessionId: string) {
    return this.cartService.getCart(sessionId);
  }

  // FR-003 — PATCH /api/v1/cart/items/:id
  @Patch('items/:id')
  updateItem(
    @CartSession() sessionId: string,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItem(sessionId, id, dto);
  }
}
