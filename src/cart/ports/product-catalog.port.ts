// Domain port to Catalog context (ref: component-map — ProductCatalogPort).
// Delivery mechanism (in-process vs HTTP) is an adapter concern — OPEN_QUESTION.
export interface ProductInfo {
  productId: string;
  unitPriceVnd: number;
  inStock: boolean;
}

export const PRODUCT_CATALOG_PORT = Symbol('PRODUCT_CATALOG_PORT');

export interface ProductCatalogPort {
  // Returns null when product does not exist.
  getProduct(productId: string): Promise<ProductInfo | null>;
}
