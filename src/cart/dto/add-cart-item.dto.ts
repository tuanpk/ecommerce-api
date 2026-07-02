import { IsInt, IsOptional, IsString, IsUUID, Max, Min } from 'class-validator';

// FR-001 — Add to cart request boundary validation
export class AddCartItemDto {
  @IsUUID('4', { message: 'productId must be a valid UUID' })
  productId!: string;

  @IsOptional()
  @IsInt()
  @Min(1, { message: 'quantity must be >= 1' })
  @Max(999, { message: 'quantity must be <= 999' })
  quantity?: number;
}
