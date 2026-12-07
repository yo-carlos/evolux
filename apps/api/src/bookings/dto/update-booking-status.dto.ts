import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import type { BookingStatus } from '../booking.entity';

export class UpdateBookingStatusDto {
  @ApiProperty({ enum: ['PENDING', 'CONFIRMED', 'CANCELLED'] })
  @IsIn(['PENDING', 'CONFIRMED', 'CANCELLED'])
  status: BookingStatus;
}
