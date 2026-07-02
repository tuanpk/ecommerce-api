// Domain error codes mapped to API error envelope
// (ref: knowledge/07-architecture/api-naming-convention.md).
import { HttpException, HttpStatus } from '@nestjs/common';

export class DomainHttpException extends HttpException {
  constructor(code: string, message: string, status: HttpStatus) {
    super({ code, message }, status);
  }
}

export class ProductNotFoundError extends DomainHttpException {
  constructor(productId: string) {
    super('PRODUCT_NOT_FOUND', `Product not found: ${productId}`, HttpStatus.NOT_FOUND);
  }
}

export class ProductOutOfStockError extends DomainHttpException {
  constructor(productId: string) {
    super('PRODUCT_OUT_OF_STOCK', `Product out of stock: ${productId}`, HttpStatus.CONFLICT);
  }
}

export class CartItemNotFoundError extends DomainHttpException {
  constructor(itemId: string) {
    super('CART_ITEM_NOT_FOUND', `Cart item not found: ${itemId}`, HttpStatus.NOT_FOUND);
  }
}
