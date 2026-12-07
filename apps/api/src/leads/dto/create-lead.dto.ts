import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateLeadDto {
  @ApiProperty({ example: 'Ana Paula' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name: string;

  @ApiProperty({ example: 'ana@empresa.cv' })
  @IsEmail()
  @MaxLength(160)
  email: string;

  @ApiPropertyOptional({ example: '+238 991 23 45' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  phone?: string;

  @ApiPropertyOptional({ example: 'Empresa Atlântico' })
  @IsOptional()
  @IsString()
  @MaxLength(140)
  company?: string;

  @ApiPropertyOptional({ example: 'desenvolvimento-web-sistemas' })
  @IsOptional()
  @IsString()
  @MaxLength(140)
  serviceSlug?: string;

  @ApiProperty({
    example: 'Precisamos de um portal interno e integração com nossa API.',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  message: string;
}
