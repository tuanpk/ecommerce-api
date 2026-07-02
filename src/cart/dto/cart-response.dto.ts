// Public API response shape (camelCase) — money in VND minor units (integer)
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
