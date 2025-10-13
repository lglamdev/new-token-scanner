import { Controller, Get, Post, Body, Param, Delete, Put } from '@nestjs/common';
import { TokensService } from './token.service';
import { CreateTokenDto } from './dtos/create-token.dto';

@Controller('tokens')
export class TokensController {
  constructor(private readonly tokenService: TokensService) {}

  @Post()
  create(@Body() dto: CreateTokenDto) {
    return this.tokenService.createToken(dto);
  }

  @Get()
  findAll() {
    return this.tokenService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tokenService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: CreateTokenDto) {
    return this.tokenService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.tokenService.remove(id);
  }
}
