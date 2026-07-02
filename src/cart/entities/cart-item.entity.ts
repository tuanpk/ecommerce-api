// CartItem entity (ref: ontology/08-database.yaml)
// unitPriceVnd: integer VND minor units — no float (NFR-005).
import {
  Column,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  JoinColumn,
} from 'typeorm';
import { CartEntity } from './cart.entity';

@Entity({ name: 'cart_items' })
@Index(['cart', 'productId'], { unique: true })
export class CartItemEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => CartEntity, (cart) => cart.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'cart_id' })
  cart: CartEntity;

  @Column({ name: 'cart_id', type: 'uuid' })
  cartId: string;

  // Cross-context reference to Catalog (Product) — not an owned FK here.
  @Column({ name: 'product_id', type: 'uuid' })
  productId: string;

  @Column({ name: 'quantity', type: 'int' })
  quantity: number;

  // Snapshot at add-time — price-lock policy pending (SRS OPEN_QUESTION Q2).
  @Column({ name: 'unit_price_vnd', type: 'bigint' })
  unitPriceVnd: number;
}
