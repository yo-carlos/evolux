import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import type { LeadStatus } from '../lead.entity';

export class UpdateLeadStatusDto {
  @ApiProperty({ enum: ['NEW', 'CONTACTED', 'QUALIFIED', 'ARCHIVED'] })
  @IsIn(['NEW', 'CONTACTED', 'QUALIFIED', 'ARCHIVED'])
  status: LeadStatus;
}
