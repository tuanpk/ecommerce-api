// Domain/persistence entity — Cart aggregate (ref: ontology/08-database.yaml)
// No PII stored (NFR-002); money as integer minor units (NFR-005).
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CartItemEntity } from './cart-item.entity';

export type CartStatus = 'active' | 'expired';

@Entity({ name: 'carts' })
export class CartEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Maps to guest session cookie `cart_session` (project convention).
  @Index({ unique: true })
  @Column({ name: 'session_id', type: 'varchar', length: 128 })
  sessionId: string;

  @Column({ name: 'status', type: 'varchar', length: 16, default: 'active' })
  status: CartStatus;

  // FR-007 — TTL boundary; null means no explicit expiry set yet.
  @Column({ name: 'expires_at', type: 'timestamptz', nullable: true })
  expiresAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @OneToMany(() => CartItemEntity, (item) => item.cart, {
    cascade: true,
    eager: true,
  })
  items: CartItemEntity[];
}
