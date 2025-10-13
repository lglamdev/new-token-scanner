import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
  } from '@nestjs/common';
  import { NetworkService } from './network.service';
import { CreateNetworkDto } from './dtos/create-network.dto';

  
  @Controller('networks')
  export class NetworkController {
    constructor(private readonly networkService: NetworkService) {}
  
    @Post()
    create(@Body() dto: CreateNetworkDto) {
      return this.networkService.create(dto);
    }
  
    @Get()
    findAll() {
      return this.networkService.findAll();
    }
  
    @Get(':id')
    findOne(@Param('id') id: string) {
      return this.networkService.findOne(id);
    }
  
    @Patch(':id')
    update(@Param('id') id: string, @Body() dto: CreateNetworkDto) {
      return this.networkService.update(id, dto);
    }
  
    @Delete(':id')
    remove(@Param('id') id: string) {
      return this.networkService.remove(id);
    }
  }
  