import { IsNotEmpty, IsString, IsNumber, IsUUID } from 'class-validator';

export class CreateTokenDto {
  @IsNotEmpty()
  @IsString()
  address: string;

  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  symbol: string;

  @IsNotEmpty()
  @IsNumber()
  decimals: number;

  @IsNotEmpty()
  @IsUUID()
  networkId: string;
}

export class UpdateTokenDto {
  @IsString()
  name?: string;

  @IsString()
  symbol?: string;

  @IsNumber()
  decimals?: number;
}
