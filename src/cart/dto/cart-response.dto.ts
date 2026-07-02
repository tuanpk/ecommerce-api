// Response shape — public JSON camelCase, money as integer minor units.
import { ApiProperty } from '@nestjs/swagger';

export class CartLineItemDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ format: 'uuid' })
  productId: string;

  @ApiProperty()
  quantity: number;

  @ApiProperty({ description: 'Integer VND minor units' })
  unitPriceVnd: number;

  @ApiProperty({ description: 'Integer VND minor units' })
  lineTotalVnd: number;
}

export class CartResponseDto {
  @ApiProperty()
  cartId: string;

  @ApiProperty({ type: [CartLineItemDto] })
  items: CartLineItemDto[];

  @ApiProperty({ description: 'Integer VND minor units' })
  subtotalVnd: number;
}
