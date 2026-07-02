import { IsInt, Max, Min } from 'class-validator';

// FR-003 — Update quantity request boundary validation
export class UpdateCartItemDto {
  @IsInt()
  @Min(1, { message: 'quantity must be >= 1' })
  @Max(999, { message: 'quantity must be <= 999' })
  quantity!: number;
}
