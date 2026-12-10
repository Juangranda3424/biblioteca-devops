import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Rol } from './entities/rol.entity.js';
import { RolService } from './rol.service.js';

const rol: Rol = {
  id_rol: '6d1f7a5c-0f7e-4b3e-9d3a-2f2c1b0a9e8d',
  nombre: 'Administrador',
  descripcion: 'Gestiona el sistema',
  estado: true,
};

describe('RolService', () => {
  let service: RolService;
  let repository: {
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    repository = {
      create: vi.fn(),
      save: vi.fn(),
      find: vi.fn(),
      findOne: vi.fn(),
      remove: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolService,
        { provide: getRepositoryToken(Rol), useValue: repository },
      ],
    }).compile();

    service = module.get<RolService>(RolService);
  });

  it('crea y guarda un rol', async () => {
    repository.create.mockReturnValue(rol);
    repository.save.mockResolvedValue(rol);

    await expect(service.create(rol)).resolves.toEqual(rol);
    expect(repository.create).toHaveBeenCalledWith(rol);
    expect(repository.save).toHaveBeenCalledWith(rol);
  });

  it('lista roles ordenados por nombre', async () => {
    repository.find.mockResolvedValue([rol]);

    await expect(service.findAll()).resolves.toEqual([rol]);
    expect(repository.find).toHaveBeenCalledWith({
      order: { nombre: 'ASC' },
    });
  });

  it('busca un rol por UUID', async () => {
    repository.findOne.mockResolvedValue(rol);

    await expect(service.findOne(rol.id_rol)).resolves.toEqual(rol);
    expect(repository.findOne).toHaveBeenCalledWith({
      where: { id_rol: rol.id_rol },
    });
  });

  it('lanza NotFoundException si el rol no existe', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.findOne(rol.id_rol)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('actualiza solo los campos enviados', async () => {
    const encontrado = Object.assign(new Rol(), rol);
    repository.findOne.mockResolvedValue(encontrado);
    repository.save.mockImplementation((actualizado: Rol) =>
      Promise.resolve(actualizado),
    );

    await expect(
      service.update(rol.id_rol, { estado: false }),
    ).resolves.toMatchObject({ ...rol, estado: false });
    expect(repository.save).toHaveBeenCalledWith(encontrado);
  });

  it('elimina el rol y confirma su UUID', async () => {
    repository.findOne.mockResolvedValue(rol);
    repository.remove.mockResolvedValue(rol);

    await expect(service.remove(rol.id_rol)).resolves.toEqual({
      eliminada: rol.id_rol,
    });
    expect(repository.remove).toHaveBeenCalledWith(rol);
  });
});
