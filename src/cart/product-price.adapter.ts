import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductPricePort } from './product-price.port';

// Temporary adapter — replace with real catalog integration.
// ASSUMPTION: catalog service not in scope of this handoff (OPEN_QUESTIONS #2).
@Injectable()
export class ProductPriceAdapter extends ProductPricePort {
  async getUnitPriceVnd(productId: string): Promise<number> {
    if (!productId) {
      throw new NotFoundException({
        error: {
          code: 'PRODUCT_NOT_FOUND',
          message: 'Product not found',
        },
      });
    }
    // Deterministic stub price (VND minor units) — replaced by catalog lookup.
    return 100_000;
  }
}
