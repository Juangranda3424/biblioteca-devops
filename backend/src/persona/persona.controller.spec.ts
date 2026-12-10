import { Test, TestingModule } from '@nestjs/testing';
import { PersonaController } from './persona.controller.js';
import { PersonaService } from './persona.service.js';
import { CreatePersonaDto } from './dto/create-persona.dto.js';

describe('PersonaController', () => {
  let controller: PersonaController;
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
      controllers: [PersonaController],
      providers: [{ provide: PersonaService, useValue: service }],
    }).compile();

    controller = module.get<PersonaController>(PersonaController);
  });

  it('delega la creacion en el servicio', async () => {
    const dto: CreatePersonaDto = {
      nombres: 'Ana',
      apellidos: 'Perez',
      identificacion: '1720856433',
      correo: 'ana.prueba@example.com',
    };
    service.create.mockResolvedValue({
      id_persona: 'uuid',
      nombres: dto.nombres,
      apellidos: dto.apellidos,
      identificacion: dto.identificacion,
      correo: dto.correo,
      estado: true,
    });

    await expect(controller.create(dto)).resolves.toMatchObject(dto);
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('pasa el UUID como string al servicio', async () => {
    service.findOne.mockResolvedValue({ id_persona: 'uuid' });

    await expect(controller.findOne('uuid')).resolves.toEqual({
      id_persona: 'uuid',
    });
    expect(service.findOne).toHaveBeenCalledWith('uuid');
  });

  it('delega el borrado en el servicio', async () => {
    service.remove.mockResolvedValue({ eliminada: 'uuid' });

    await expect(controller.remove('uuid')).resolves.toEqual({
      eliminada: 'uuid',
    });
  });
});
