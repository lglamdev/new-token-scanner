import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ethers } from 'ethers';
import { CompiledInstruction, Connection, PublicKey, TransactionInstruction, TransactionMessage, VersionedTransaction } from '@solana/web3.js';
import { publicKey } from '@metaplex-foundation/umi';
import { mplTokenMetadata, fetchDigitalAsset } from '@metaplex-foundation/mpl-token-metadata';
import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { Token } from 'src/database/entities/token.entity';
import { Network } from 'src/database/entities/network.entity';
import { CreateTokenDto } from './dtos/create-token.dto';


@Injectable()
export class TokensService {
    private readonly logger = new Logger(TokensService.name);

    constructor(
        @InjectRepository(Token)
        private tokenRepo: Repository<Token>,
        @InjectRepository(Network)
        private networkRepo: Repository<Network>,

    ) { }

    findAll() {
        return this.tokenRepo.find({ relations: ['network'] });
    }

    findOne(id: string) {
        return this.tokenRepo.findOne({ where: { id }, relations: ['network'] });
    }

    async createToken(dto: CreateTokenDto) {
        const network = await this.networkRepo.findOneBy({ id: dto.networkId });
        if (!network) throw new NotFoundException('Network not found');

        const token = this.tokenRepo.create({
            address: dto.address,
            name: dto.name,
            symbol: dto.symbol,
            decimals: dto.decimals,
            network,
        });

        return this.tokenRepo.save(token);
    }

    async update(id: string, dto: CreateTokenDto) {
        const token = await this.findOne(id);
        if (!token) throw new NotFoundException('Token not found');

        Object.assign(token, dto);
        return this.tokenRepo.save(token);
    }

    async remove(id: string): Promise<void> {
        const token = await this.findOne(id);
        if (!token) throw new NotFoundException('Token not found');

        await this.tokenRepo.delete(id);
    }

    @Cron(CronExpression.EVERY_6_HOURS)
    async crawlTokenMetadata() {
        const networks = await this.networkRepo.find();
        this.logger.log(`Starting token metadata crawl for ${networks.length} networks...`);

        for (const network of networks) {
            try {
                if (network.type === 'EVM') {
                    await this.crawlEvmNetwork(network);
                } else if (network.type === 'SVM') {
                    await this.crawlSolanaNetwork(network);
                }
            } catch (err) {
                this.logger.warn(
                    `Failed crawling ${network.name}: ${err.message}`,
                );
            }
        }
    }

    private async crawlEvmNetwork(network: Network) {
        const provider = new ethers.JsonRpcProvider(network.rpcUrl);
        const latestBlock = await provider.getBlockNumber();
        const startBlock = Math.max(latestBlock - 10, 0);

        this.logger.log(`[${network.name}] scanning blocks ${startBlock} → ${latestBlock}`);

        const transferTopic = ethers.id('Transfer(address,address,uint256)');
        const logs = await provider.getLogs({
            fromBlock: startBlock,
            toBlock: latestBlock,
            topics: [transferTopic],
        });

        const uniqueAddresses = [...new Set(logs.map((log) => log.address.toLowerCase()))];
        this.logger.log(`Found ${uniqueAddresses.length} token contracts`);

        for (const address of uniqueAddresses) {
            const exists = await this.tokenRepo.exists({ where: { address, network: { id: network.id } } });
            if (exists) continue;

            try {
                const erc20 = new ethers.Contract(
                    address,
                    [
                        'function name() view returns (string)',
                        'function symbol() view returns (string)',
                        'function decimals() view returns (uint8)',
                    ],
                    provider,
                );

                const [name, symbol, decimals] = await Promise.all([
                    erc20.name(),
                    erc20.symbol(),
                    erc20.decimals(),
                ]);

                const token = this.tokenRepo.create({
                    address,
                    name,
                    symbol,
                    decimals,
                    network,
                });

                await this.tokenRepo.save(token);
                this.logger.log(`Added ${symbol} (${address})`);
            } catch (err) {
                this.logger.warn(`Failed to fetch ERC20 metadata for ${address}: ${err.message}`);
            }
        }
    }

    private async crawlSolanaNetwork(network: Network) {
        const connection = new Connection(network.rpcUrl);
        const umi = createUmi(network.rpcUrl).use(mplTokenMetadata());

        const latestSlot = await connection.getSlot();
        const startSlot = Math.max(latestSlot - 10, 0);
        this.logger.log(`[${network.name}] scanning slots ${startSlot} → ${latestSlot}`);

        for (let slot = startSlot; slot <= latestSlot; slot++) {
            const block = await connection.getBlock(slot, { maxSupportedTransactionVersion: 0 });
            if (!block?.transactions) continue;

            for (const tx of block.transactions) {
                const msg = tx.transaction.message;

                let instructions: (TransactionInstruction | CompiledInstruction)[];
                let accountKeys: PublicKey[];

                if ('instructions' in msg) {
                    instructions = msg.instructions;
                    accountKeys = msg.accountKeys;
                } else {
                    const versionedTx = new VersionedTransaction(msg);
                    const decompiled = TransactionMessage.decompile(versionedTx.message, {
                        addressLookupTableAccounts: [],
                    });
                    instructions = decompiled.instructions;
                    accountKeys = decompiled.compileToLegacyMessage().staticAccountKeys;
                }

                for (const ix of instructions) {
                    let programId: PublicKey;
                    let accountIndex0: number | undefined;

                    if ('programId' in ix) {
                        programId = ix.programId;
                        accountIndex0 = ix.keys[0]?.pubkey
                            ? accountKeys.findIndex(k => k.equals(ix.keys[0].pubkey))
                            : undefined;
                    } else {
                        programId = accountKeys[ix.programIdIndex];
                        accountIndex0 = ix.accounts[0];
                    }
                    if (programId.equals(new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'))) {
                        const mintAddress =
                            accountIndex0 !== undefined ? accountKeys[accountIndex0]?.toBase58() : null;
                        if (!mintAddress) continue;

                        const exists = await this.tokenRepo.exists({
                            where: { address: mintAddress, network: { id: network.id } },
                        });
                        if (exists) continue;

                        try {
                            const asset = await fetchDigitalAsset(umi, publicKey(mintAddress));
                            const token = this.tokenRepo.create({
                                address: mintAddress,
                                name: asset.metadata.name,
                                symbol: asset.metadata.symbol,
                                decimals: 6,
                                network,
                            });
                            await this.tokenRepo.save(token);
                            this.logger.log(`Added ${token.symbol} (${mintAddress})`);
                        } catch (err) {
                            this.logger.warn(`Failed to fetch Solana token ${mintAddress}: ${err.message}`);
                        }
                    }
                }
            }
        }
    }
}
