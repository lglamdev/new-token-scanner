import { DataSource } from 'typeorm';
import { Network } from '../entities/network.entity';

export const seedNetworks = async (dataSource: DataSource) => {
  const networkRepo = dataSource.getRepository(Network);

  const existing = await networkRepo.find();
  if (existing.length > 0) {
    console.log('Networks already seeded.');
    return;
  }

  const networks: Partial<Network>[] = [
    {
      name: 'Ethereum Mainnet',
      chainId: '1',
      type: 'EVM',
      rpcUrl: 'https://eth.llamarpc.com',
      explorerUrl: 'https://etherscan.io',
    },
    {
      name: 'Sepolia Testnet',
      chainId: '11155111',
      type: 'EVM',
      rpcUrl: 'https://sepolia.infura.io/v3/YOUR_INFURA_KEY',
      explorerUrl: 'https://sepolia.etherscan.io',
    },
    {
      name: 'Solana Mainnet Beta',
      chainId: 'mainnet-beta',
      type: 'SVM',
      rpcUrl: 'https://api.mainnet-beta.solana.com',
      explorerUrl: 'https://explorer.solana.com',
    },
    {
      name: 'Solana Devnet',
      chainId: 'devnet',
      type: 'SVM',
      rpcUrl: 'https://api.devnet.solana.com',
      explorerUrl: 'https://explorer.solana.com?cluster=devnet',
    },
  ];

  await networkRepo.save(networks);
  console.log('Seeded 4 networks successfully.');
};
