import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateServiceDto {
  @ApiProperty({ example: 'Desenvolvimento Web & Sistemas Sob Medida' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title: string;

  @ApiProperty({ example: 'desenvolvimento-web-sistemas' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(140)
  slug: string;

  @ApiProperty({ example: 'Criação de plataformas modernas, rápidas e escaláveis.' })
  @IsString()
  @IsNotEmpty()
  shortDescription: string;

  @ApiPropertyOptional({ example: 'Descrição detalhada do escopo, tecnologias e entregas...' })
  @IsString()
  @IsOptional()
  fullDescription?: string;

  @ApiPropertyOptional({ example: 'Code2' })
  @IsString()
  @IsOptional()
  iconName?: string;

  @ApiPropertyOptional({ example: 'https://exemplo.com/imagem.png' })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({ default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({ default: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  displayOrder?: number;
}