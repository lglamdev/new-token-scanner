import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';

export class CreateNetworkDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  chainId: string;

  @IsEnum(['EVM', 'SVM'])
  type: 'EVM' | 'SVM';

  @IsNotEmpty()
  @IsUrl({ require_tld: false })
  rpcUrl: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  explorerUrl?: string;

  @IsOptional()
  isActive?: boolean;
}
