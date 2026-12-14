import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm'

import { User } from './entities/user.entity.js'
import { CreateUserDto } from './dto/create-users.dto.js';
import { UpdateUserDto } from './dto/update-users.dto.js';
import { QueryUsersDto } from './dto/query-users.dto.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.userRepository.create(createUserDto)
    try {
      return await this.userRepository.save(user)
    } catch (err) {
      this.rethrowUniqueViolation(err)
      throw err
    }
  }

  async findAll(query: QueryUsersDto) {
    const { page, limit } = query

    const [data, total] = await this.userRepository.findAndCount({
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit
      })
    return {data, total, page, limit}
  }

  async findOne(id: string): Promise<User>{
    const user = await this.userRepository.findOne({ where: {id} })

    if (!user) {
      throw new NotFoundException(`User with id "${id}" not found`)
    }

    return user
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id)
    this.userRepository.merge(user, updateUserDto)

    try {
      return await this.userRepository.save(user)
    } catch (err) {
      this.rethrowUniqueViolation(err)
      throw err
    }
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOne(id)
    await this.userRepository.remove(user)
  }

  private rethrowUniqueViolation(err: unknown): void {
    if (
      err instanceof QueryFailedError &&
      (err.driverError as {code?: string}).code === '23505'
    ) {
      const detail = (err.driverError as { detail?: string }).detail ?? ''
      const field = detail.match(/Key \((\w+)\)/)?.[1] ?? 'field'
      throw new ConflictException(`A user with this ${field} already exists`)
    }
  }
}
