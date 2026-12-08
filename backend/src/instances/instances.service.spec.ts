import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { InstancesService } from './instances.service';
import { CloudInstance, InstanceStatus } from './instance.entity';
import { AllowedRegion, AllowedType } from './create-instance.dto';

describe('InstancesService', () => {
  let service: InstancesService;
  const mockRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn((dto) => ({ id: 'uuid-123', ...dto })),
    save: jest.fn((entity) => Promise.resolve(entity)),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InstancesService,
        { provide: getRepositoryToken(CloudInstance), useValue: mockRepo },
      ],
    }).compile();

    service = module.get<InstancesService>(InstancesService);
  });

  it('should provision a running GPU node with accurate pricing', async () => {
    const result = await service.create({
      name: 'ai-gpu-worker-01',
      region: AllowedRegion.MUMBAI,
      instanceType: AllowedType.GPU_NODE,
    });
    expect(result.status).toBe(InstanceStatus.RUNNING);
    expect(result.hourlyCostUsd).toBe(1.006);
    expect(result.privateIp).toMatch(/^10\.24\./);
  });

  it('should throw NotFoundException for unknown instance ID', async () => {
    mockRepo.findOne.mockResolvedValue(null);
    await expect(service.updateStatus('bad-id', InstanceStatus.STOPPED)).rejects.toThrow(NotFoundException);
  });

  it('should prevent restarting a terminated instance', async () => {
    mockRepo.findOne.mockResolvedValue({ id: 'uuid-1', status: InstanceStatus.TERMINATED });
    await expect(service.updateStatus('uuid-1', InstanceStatus.RUNNING)).rejects.toThrow(BadRequestException);
  });
});
