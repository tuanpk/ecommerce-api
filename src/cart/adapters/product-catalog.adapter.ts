// Placeholder adapter implementing ProductCatalogPort (FR-002).
// TODO(architect): confirm integration transport (in-process module vs HTTP) — OPEN_QUESTION.
// Circuit-breaker / stale-price fallback for NFR-003 pending policy confirmation.
import { Injectable } from '@nestjs/common';
import {
  ProductCatalogPort,
  ProductInfo,
} from '../ports/product-catalog.port';

@Injectable()
export class ProductCatalogAdapter implements ProductCatalogPort {
  // Deterministic stub until Catalog context integration is confirmed.
  async getProduct(productId: string): Promise<ProductInfo | null> {
    if (!productId) {
      return null;
    }
    return {
      productId,
      unitPriceVnd: 100_000,
      inStock: true,
    };
  }
}
