import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Network } from 'src/database/entities/network.entity';
import { Repository } from 'typeorm';
import { CreateNetworkDto } from './dtos/create-network.dto';

@Injectable()
export class NetworkService {
  constructor(
    @InjectRepository(Network)
    private readonly networkRepository: Repository<Network>,
  ) {}

  async create(createDto: CreateNetworkDto): Promise<Network> {
    const network = this.networkRepository.create(createDto);
    return await this.networkRepository.save(network);
  }

  async findAll(): Promise<Network[]> {
    return await this.networkRepository.find();
  }

  async findOne(id: string): Promise<Network> {
    const network = await this.networkRepository.findOne({ where: { id } });
    if (!network) throw new NotFoundException(`Network ${id} not found`);
    return network;
  }

  async update(id: string, updateDto: CreateNetworkDto): Promise<Network> {
    const network = await this.findOne(id);
    Object.assign(network, updateDto);
    return await this.networkRepository.save(network);
  }

  async remove(id: string): Promise<void> {
    const network = await this.findOne(id);
    await this.networkRepository.remove(network);
  }
}
