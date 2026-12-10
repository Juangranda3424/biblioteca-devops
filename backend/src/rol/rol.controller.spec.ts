import { Test, TestingModule } from '@nestjs/testing';
import { CreateRolDto } from './dto/create-rol.dto.js';
import { RolController } from './rol.controller.js';
import { RolService } from './rol.service.js';

describe('RolController', () => {
  let controller: RolController;
  const service = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RolController],
      providers: [{ provide: RolService, useValue: service }],
    }).compile();

    controller = module.get<RolController>(RolController);
  });

  it('delega la creación en el servicio', async () => {
    const dto: CreateRolDto = {
      nombre: 'Administrador',
      descripcion: 'Gestiona el sistema',
    };
    service.create.mockResolvedValue({ id_rol: 'uuid', ...dto, estado: true });

    await expect(controller.create(dto)).resolves.toMatchObject(dto);
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('delega la búsqueda por UUID en el servicio', async () => {
    service.findOne.mockResolvedValue({ id_rol: 'uuid' });

    await expect(controller.findOne('uuid')).resolves.toEqual({
      id_rol: 'uuid',
    });
    expect(service.findOne).toHaveBeenCalledWith('uuid');
  });

  it('delega la eliminación en el servicio', async () => {
    service.remove.mockResolvedValue({ eliminada: 'uuid' });

    await expect(controller.remove('uuid')).resolves.toEqual({
      eliminada: 'uuid',
    });
  });
});
