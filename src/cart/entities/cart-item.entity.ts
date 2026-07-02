import {
  Column,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CartEntity } from './cart.entity';

// ref: ontology/08-database.yaml — cart_item
@Entity({ name: 'cart_items' })
@Index(['cart', 'productId'], { unique: true })
export class CartItemEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => CartEntity, (cart) => cart.items, { onDelete: 'CASCADE' })
  cart!: CartEntity;

  @Column({ name: 'product_id', type: 'uuid' })
  productId!: string;

  @Column({ name: 'quantity', type: 'int' })
  quantity!: number;

  // VND integer minor units — no float (commerce-conventions.md)
  @Column({ name: 'unit_price_vnd', type: 'bigint' })
  unitPriceVnd!: number;
}
