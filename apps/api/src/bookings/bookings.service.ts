import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Booking } from './booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';

export const DEFAULT_SLOTS = [
  '09:00',
  '10:00',
  '11:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
];

function addOneHour(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const nextHour = (h + 1) % 24;
  return `${String(nextHour).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
  ) {}

  async getAvailability(date: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new BadRequestException('Parâmetro date deve estar em YYYY-MM-DD.');
    }

    const activeBookings = await this.bookingRepository.find({
      where: {
        bookingDate: date,
        status: Not('CANCELLED'),
      },
    });

    const occupiedTimes = new Set(activeBookings.map((b) => b.startTime));

    return {
      date,
      slots: DEFAULT_SLOTS.map((time) => ({
        startTime: time,
        endTime: addOneHour(time),
        available: !occupiedTimes.has(time),
      })),
    };
  }

  async create(dto: CreateBookingDto): Promise<Booking> {
    if (!DEFAULT_SLOTS.includes(dto.startTime)) {
      throw new BadRequestException(
        `Horário inválido. Horários permitidos: ${DEFAULT_SLOTS.join(', ')}`,
      );
    }

    const conflict = await this.bookingRepository.findOne({
      where: {
        bookingDate: dto.bookingDate,
        startTime: dto.startTime,
        status: Not('CANCELLED'),
      },
    });

    if (conflict) {
      throw new ConflictException(
        `O horário ${dto.startTime} do dia ${dto.bookingDate} já está reservado.`,
      );
    }

    const booking = this.bookingRepository.create({
      clientName: dto.clientName.trim(),
      clientEmail: dto.clientEmail.trim().toLowerCase(),
      clientPhone: dto.clientPhone?.trim() || null,
      serviceSlug: dto.serviceSlug?.trim() || null,
      bookingDate: dto.bookingDate,
      startTime: dto.startTime,
      endTime: addOneHour(dto.startTime),
      notes: dto.notes?.trim() || null,
      status: 'PENDING',
    });

    return this.bookingRepository.save(booking);
  }

  async findAll(): Promise<Booking[]> {
    return this.bookingRepository.find({
      order: { bookingDate: 'ASC', startTime: 'ASC' },
    });
  }

  async updateStatus(id: string, dto: UpdateBookingStatusDto): Promise<Booking> {
    const booking = await this.bookingRepository.findOne({ where: { id } });
    if (!booking) {
      throw new NotFoundException(`Agendamento com id "${id}" não encontrado.`);
    }

    if (dto.status !== 'CANCELLED' && booking.status === 'CANCELLED') {
      const conflict = await this.bookingRepository.findOne({
        where: {
          bookingDate: booking.bookingDate,
          startTime: booking.startTime,
          status: Not('CANCELLED'),
        },
      });
      if (conflict) {
        throw new ConflictException(
          `Não é possível reativar: o horário ${booking.startTime} de ${booking.bookingDate} já foi ocupado.`,
        );
      }
    }

    booking.status = dto.status;
    return this.bookingRepository.save(booking);
  }
}
