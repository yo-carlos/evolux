import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreateBookingDto {
  @ApiProperty({ example: 'Mariana Silva' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  clientName: string;

  @ApiProperty({ example: 'mariana@empresa.cv' })
  @IsEmail()
  @MaxLength(160)
  clientEmail: string;

  @ApiPropertyOptional({ example: '+238 992 10 20' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  clientPhone?: string;

  @ApiPropertyOptional({ example: 'desenvolvimento-web-sistemas' })
  @IsOptional()
  @IsString()
  @MaxLength(140)
  serviceSlug?: string;

  @ApiProperty({ example: '2026-12-10' })
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'bookingDate deve estar no formato YYYY-MM-DD',
  })
  bookingDate: string;

  @ApiProperty({ example: '10:00' })
  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'startTime deve estar no formato HH:mm',
  })
  startTime: string;

  @ApiPropertyOptional({ example: 'Reunião de levantamento de requisitos.' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}
