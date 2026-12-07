import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';

@Entity('bookings')
export class Booking {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 120 })
  clientName: string;

  @Column({ length: 160 })
  clientEmail: string;

  @Column({ type: 'varchar', length: 40, nullable: true })
  clientPhone: string | null;

  @Column({ type: 'varchar', length: 140, nullable: true })
  serviceSlug: string | null;

  @Column({ type: 'varchar', length: 10 })
  bookingDate: string; // YYYY-MM-DD

  @Column({ type: 'varchar', length: 5 })
  startTime: string; // HH:mm

  @Column({ type: 'varchar', length: 5 })
  endTime: string; // HH:mm

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'varchar', length: 20, default: 'PENDING' })
  status: BookingStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
