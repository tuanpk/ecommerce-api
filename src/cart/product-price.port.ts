// Domain port — price lookup. Implementation resolves from ProductModule/catalog.
// Placeholder adapter until catalog integration is wired (see OPEN_QUESTIONS).
export abstract class ProductPricePort {
  abstract getUnitPriceVnd(productId: string): Promise<number>;
}
