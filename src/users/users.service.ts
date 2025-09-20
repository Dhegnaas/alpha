// src/users/users.service.ts
import { Injectable, BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DeepPartial } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) {}

  private normEmail(email: string) {
    return email.trim().toLowerCase();
  }

  private normRole(role?: string): string {
    return role?.trim().toLowerCase() || 'user';
  }

  async create(dto: CreateUserDto): Promise<User> {
    if (!dto.email || !dto.password) throw new BadRequestException('Email and password required');

    const email = this.normEmail(dto.email);
    if (await this.repo.findOne({ where: { email } })) throw new ConflictException('Email already registered');

    const user: DeepPartial<User> = {
      email,
      password: dto.password,
      role_code: this.normRole(dto.role),
      firstname: dto.firstname,
      lastname: dto.lastname,
      phone: dto.phone,
      image: dto.image,
    };

    const saved = await this.repo.save(this.repo.create(user));
    (saved as any).password = undefined;
    return saved;
  }

  findAll() {
    return this.repo.find();
  }

  findOne(id: number) {
    return this.repo.findOne({ where: { id } });
  }

  async findByEmailWithPassword(email: string) {
    const e = this.normEmail(email);
    return this.repo
      .createQueryBuilder('u')
      .addSelect('u.password')
      .where('u.email = :email', { email: e })
      .getOne();
  }

  async update(id: number, dto: UpdateUserDto) {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    if (dto.email) user.email = this.normEmail(dto.email);
    if (dto.password) user.password = dto.password;
    if (dto.firstname !== undefined) user.firstname = dto.firstname;
    if (dto.lastname !== undefined) user.lastname = dto.lastname;
    if (dto.phone !== undefined) user.phone = dto.phone;
    if (dto.image !== undefined) user.image = dto.image;
    if (dto.role) user.role_code = this.normRole(dto.role);

    const saved = await this.repo.save(user);
    (saved as any).password = undefined;
    return saved;
  }

  async remove(id: number) {
    await this.repo.delete(id);
    return { deleted: true };
  }
}
