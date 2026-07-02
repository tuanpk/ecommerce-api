import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator';

// FR-001 — Add to cart request boundary validation
export class AddCartItemDto {
  @ApiProperty({ format: 'uuid', description: 'Product identifier' })
  @IsUUID('4', { message: 'productId must be a valid UUID' })
  productId!: string;

  @ApiPropertyOptional({ minimum: 1, maximum: 999, default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1, { message: 'quantity must be >= 1' })
  @Max(999, { message: 'quantity must be <= 999' })
  quantity?: number;
}
