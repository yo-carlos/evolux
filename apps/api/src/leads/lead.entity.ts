import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export type LeadStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'ARCHIVED';

@Entity('leads')
export class Lead {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 120 })
  name: string;

  @Column({ length: 160 })
  email: string;

  @Column({ type: 'varchar', length: 40, nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', length: 140, nullable: true })
  company: string | null;

  @Column({ type: 'varchar', length: 140, nullable: true })
  serviceSlug: string | null;

  @Column({ type: 'text' })
  message: string;

  @Column({ type: 'varchar', length: 24, default: 'NEW' })
  status: LeadStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
