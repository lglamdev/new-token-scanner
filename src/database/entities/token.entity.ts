// src/tokens/token.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Network } from './network.entity';

@Entity()
export class Token {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  symbol: string;

  @Column()
  address: string;

  @Column('int')
  decimals: number;

  @Column({ nullable: true })
  logoUrl: string;

  @ManyToOne(() => Network, (network) => network.tokens, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'networkId' })
  network: Network;

  @Column()
  networkId: string;
}
