// Request DTO — update quantity (FR-003). quantity=0 => remove (FR-004).
import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class UpdateCartItemDto {
  @ApiProperty({ minimum: 0, example: 5 })
  @IsInt()
  @Min(0)
  quantity: number;
}
