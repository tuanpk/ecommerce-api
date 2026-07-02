import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CartItemEntity } from './cart-item.entity';

// ref: ontology/08-database.yaml — cart aggregate root
// DDL ownership: Database agent. Entity mirrors ERD summary from architecture handoff.
@Entity({ name: 'carts' })
export class CartEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // Guest cart binding — cart_session cookie (ADR-001)
  @Column({ name: 'session_id', type: 'varchar', length: 255, unique: true })
  sessionId!: string;

  @OneToMany(() => CartItemEntity, (item) => item.cart, {
    cascade: true,
    eager: true,
  })
  items!: CartItemEntity[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
