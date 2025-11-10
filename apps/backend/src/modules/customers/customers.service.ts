import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { Customer } from '../../entities/customer.entity';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { Reservation } from '../../entities/reservation.entity';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer)
    private readonly customersRepository: Repository<Customer>,
    @InjectRepository(Reservation)
    private readonly reservationsRepository: Repository<Reservation>,
  ) {}

  create(dto: CreateCustomerDto) {
    const entity = this.customersRepository.create(dto);
    return this.customersRepository.save(entity);
  }

  findAll(query?: string) {
    if (query) {
      return this.customersRepository.find({
        where: [
          { fullName: ILike(`%${query}%`) },
          { email: ILike(`%${query}%`) },
        ],
        order: { fullName: 'ASC' },
      });
    }
    return this.customersRepository.find({ order: { fullName: 'ASC' } });
  }

  async findOne(id: string) {
    const customer = await this.customersRepository.findOne({ where: { id } });
    if (!customer) {
      throw new NotFoundException('Cliente no encontrado');
    }
    return customer;
  }

  async update(id: string, dto: UpdateCustomerDto) {
    const customer = await this.findOne(id);
    Object.assign(customer, dto);
    return this.customersRepository.save(customer);
  }

  async remove(id: string) {
    const customer = await this.findOne(id);
    await this.customersRepository.remove(customer);
    return { deleted: true };
  }

  async history(id: string) {
    const customer = await this.findOne(id);
    const reservations = await this.reservationsRepository.find({
      where: { customer: { id } },
      order: { startsAt: 'DESC' },
    });
    return { customer, points: customer.points, reservations };
  }

  async loyaltyReport(id: string) {
    const { customer, reservations } = await this.history(id);
    return {
      customer,
      totalPoints: customer.points,
      lastReservations: reservations.slice(0, 10).map((res) => res),
    };
  }
}
