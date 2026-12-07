import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { Service } from './entities/service.entity';

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(Service)
    private readonly servicesRepository: Repository<Service>,
  ) {}

  async create(createServiceDto: CreateServiceDto): Promise<Service> {
    const existing = await this.servicesRepository.findOne({
      where: { slug: createServiceDto.slug },
    });

    if (existing) {
      throw new ConflictException(
        `Já existe um serviço com o slug "${createServiceDto.slug}".`,
      );
    }

    const service = this.servicesRepository.create(createServiceDto);
    return this.servicesRepository.save(service);
  }

  async findAll(onlyActive = false): Promise<Service[]> {
    return this.servicesRepository.find({
      where: onlyActive ? { isActive: true } : {},
      order: {
        displayOrder: 'ASC',
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: string): Promise<Service> {
    const service = await this.servicesRepository.findOne({ where: { id } });

    if (!service) {
      throw new NotFoundException(`Serviço com ID "${id}" não encontrado.`);
    }

    return service;
  }

  async findBySlug(slug: string): Promise<Service> {
    const service = await this.servicesRepository.findOne({ where: { slug } });

    if (!service) {
      throw new NotFoundException(`Serviço com slug "${slug}" não encontrado.`);
    }

    return service;
  }

  async update(
    id: string,
    updateServiceDto: UpdateServiceDto,
  ): Promise<Service> {
    const service = await this.findOne(id);

    if (updateServiceDto.slug && updateServiceDto.slug !== service.slug) {
      const slugInUse = await this.servicesRepository.findOne({
        where: { slug: updateServiceDto.slug },
      });

      if (slugInUse) {
        throw new ConflictException(
          `Já existe um serviço com o slug "${updateServiceDto.slug}".`,
        );
      }
    }

    Object.assign(service, updateServiceDto);
    return this.servicesRepository.save(service);
  }

  async remove(id: string): Promise<{ deleted: boolean; id: string }> {
    const service = await this.findOne(id);
    await this.servicesRepository.remove(service);
    return { deleted: true, id };
  }
}