import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TableEntity } from '../../entities/table.entity';
import { CreateTableDto } from './dto/create-table.dto';
import { UpdateTableDto } from './dto/update-table.dto';
import { ReservationsGateway } from '../../gateways/reservations.gateway';

@Injectable()
export class TablesService {
  constructor(
    @InjectRepository(TableEntity)
    private readonly tablesRepository: Repository<TableEntity>,
    private readonly gateway: ReservationsGateway,
  ) {}

  async create(dto: CreateTableDto) {
    const existing = await this.tablesRepository.findOne({
      where: { number: dto.number },
    });
    if (existing) {
      throw new ConflictException('Ya existe una mesa con ese número');
    }
    const entity = this.tablesRepository.create(dto);
    const saved = await this.tablesRepository.save(entity);
    this.gateway.emitTableUpdated(saved);
    return saved;
  }

  findAll() {
    return this.tablesRepository.find({ order: { number: 'ASC' } });
  }

  async findOne(id: string) {
    const table = await this.tablesRepository.findOne({ where: { id } });
    if (!table) {
      throw new NotFoundException('Mesa no encontrada');
    }
    return table;
  }

  async update(id: string, dto: UpdateTableDto) {
    const table = await this.findOne(id);
    Object.assign(table, dto);
    const saved = await this.tablesRepository.save(table);
    this.gateway.emitTableUpdated(saved);
    return saved;
  }

  async remove(id: string) {
    const table = await this.findOne(id);
    await this.tablesRepository.remove(table);
    this.gateway.emitTableUpdated({ id, deleted: true });
    return { deleted: true };
  }
}
