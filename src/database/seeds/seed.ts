import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { Network } from '../entities/network.entity';
import { seedNetworks } from './network.seed';
import { Token } from '../entities/token.entity';

config();

const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASS || 'token_scanner',
    database: process.env.DB_NAME || 'tokens',
    entities: [Network, Token],
    synchronize: true,
});

dataSource
    .initialize()
    .then(async () => {
        console.log('Connected to database');
        await seedNetworks(dataSource);
        await dataSource.destroy();
        process.exit(0);
    })
    .catch((err) => {
        console.error('Seed failed', err);
        process.exit(1);
    });
