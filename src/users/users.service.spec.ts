import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service.js';
import { NotFoundException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './entities/user.entity.js';

describe('UsersService', () => {
  let service: UsersService;

  // fake repository: one vi.fn() per method the service calls
  const repo = {
    create: vi.fn(),
    save: vi.fn(),
    findAndCount: vi.fn(),
    findOne: vi.fn(),
    merge: vi.fn(),
    remove: vi.fn()
  }

  beforeEach(async () => {
    vi.clearAllMocks(); //reset call history between tests

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useValue: repo },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('findOne throws NotFound when user is missing', async () => {
    repo.findOne.mockResolvedValue(null)
    await expect(service.findOne('some-id')).rejects.toThrow(NotFoundException)
  })

  it('create turns a duplicate username into Conflict', async () => {
    const dup = new QueryFailedError('INSERT', [], {
      code: '23505',
      detail: 'Key (username)=(saumil) already exists',
    } as any)
    repo.create.mockReturnValue({})
    repo.save.mockRejectedValue(dup)

    await expect(
      service.create({ name: 'A', email: 'a@x.com', username: 'saumil' }),
    ).rejects.toThrow('A user with this username already exists')
  });

  it('findAll computes skip form page and limit', async () => {
    repo.findAndCount.mockResolvedValue([[], 0])
    await service.findAll({ page: 3, limit: 10 })
    expect(repo.findAndCount).toHaveBeenCalledWith(
      expect.objectContaining({skip: 20, take:10})
    )
  })
});
