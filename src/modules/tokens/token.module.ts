import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TokensService } from './token.service';
import { TokensController } from './token.controller';
import { Token } from 'src/database/entities/token.entity';
import { Network } from 'src/database/entities/network.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Token, Network])],
  controllers: [TokensController],
  providers: [TokensService],
})
export class TokenModule {}