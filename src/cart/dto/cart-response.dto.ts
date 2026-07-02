// Public API response shape (camelCase) — money in VND minor units (integer)
// ref: knowledge/07-architecture/api-naming-convention.md
export interface CartItemResponse {
  id: string;
  productId: string;
  quantity: number;
  unitPriceVnd: number;
  lineTotalVnd: number;
}

export interface CartResponse {
  cartId: string;
  items: CartItemResponse[];
  subtotalVnd: number;
}
