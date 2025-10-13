// src/networks/network.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Token } from './token.entity';

@Entity()
export class Network {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string; // e.g. "Ethereum Mainnet", "Solana Mainnet"

  @Column({ unique: true })
  chainId: string; // e.g. "1" for Ethereum, "solana-mainnet-beta" for Solana

  @Column()
  type: 'EVM' | 'SVM'; // EVM = Ethereum-based, SVM = Solana-based

  @Column({ nullable: true })
  rpcUrl: string;

  @Column({ nullable: true })
  explorerUrl: string;

  @OneToMany(() => Token, (token) => token.network)
  tokens: Token[];
}
