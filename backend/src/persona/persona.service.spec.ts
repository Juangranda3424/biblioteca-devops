import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PersonaService } from './persona.service.js';
import { Persona } from './entities/persona.entity.js';
import { CreatePersonaDto } from './dto/create-persona.dto.js';
import { UpdatePersonaDto } from './dto/update-persona.dto.js';

// Persona de ejemplo reutilizada en todos los casos
const persona: Persona = {
  id_persona: '550e8400-e29b-41d4-a716-446655440000',
  nombres: 'Ana',
  apellidos: 'Perez',
  identificacion: '1720856433',
  correo: 'ana.prueba@example.com',
  telefono: '0991234567',
  estado: true,
};

const ID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

describe('PersonaService', () => {
  let service: PersonaService;

  // Repositorio simulado: sustituye a TypeORM, no se usa PostgreSQL
  let repository: {
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  // Se recrean los mocks antes de cada caso para evitar contaminación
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
        PersonaService,
        { provide: getRepositoryToken(Persona), useValue: repository },
      ],
    }).compile();

    service = module.get<PersonaService>(PersonaService);
  });

  // ---------------------------------------------------------------- create
  it('C01: crea y guarda una persona', async () => {
    // ARRANGE
    const dto: CreatePersonaDto = {
      nombres: persona.nombres,
      apellidos: persona.apellidos,
      identificacion: persona.identificacion,
      correo: persona.correo,
      telefono: persona.telefono,
    };
    repository.create.mockReturnValue(persona);
    repository.save.mockResolvedValue(persona);

    // ACT
    const resultado = await service.create(dto);

    // ASSERT
    expect(repository.create).toHaveBeenCalledWith(dto);
    expect(repository.save).toHaveBeenCalledWith(persona);
    // Aserción incorrecta temporal (antes decía: expect(resultado).toEqual(persona);)
    expect(resultado.nombres).toBe('NombreIncorrecto');
  });

  it('C02: propaga el error si el repositorio falla al guardar', async () => {
    // ARRANGE
    const dto: CreatePersonaDto = {
      nombres: persona.nombres,
      apellidos: persona.apellidos,
      identificacion: persona.identificacion,
      correo: persona.correo,
    };
    repository.create.mockReturnValue(persona);
    repository.save.mockRejectedValue(new Error('identificacion duplicada'));

    // ACT + ASSERT
    await expect(service.create(dto)).rejects.toThrow(
      'identificacion duplicada',
    );
    expect(repository.create).toHaveBeenCalledWith(dto);
    expect(repository.save).toHaveBeenCalledTimes(1);
  });

  // --------------------------------------------------------------- findAll
  it('C03: lista las personas ordenadas por apellidos y nombres', async () => {
    // ARRANGE
    const otra: Persona = {
      ...persona,
      id_persona: '11111111-1111-4111-8111-111111111111',
      nombres: 'Luis',
      apellidos: 'Zambrano',
    };
    repository.find.mockResolvedValue([persona, otra]);

    // ACT
    const resultado = await service.findAll();

    // ASSERT
    expect(repository.find).toHaveBeenCalledWith({
      order: { apellidos: 'ASC', nombres: 'ASC' },
    });
    expect(resultado).toEqual([persona, otra]);
  });

  it('C04: devuelve un arreglo vacío si no hay personas', async () => {
    // ARRANGE
    repository.find.mockResolvedValue([]);

    // ACT
    const resultado = await service.findAll();

    // ASSERT
    expect(resultado).toEqual([]);
    expect(repository.find).toHaveBeenCalledTimes(1);
  });

  // --------------------------------------------------------------- findOne
  it('C05: devuelve la persona cuando el ID existe', async () => {
    // ARRANGE
    repository.findOne.mockResolvedValue(persona);

    // ACT
    const resultado = await service.findOne(persona.id_persona);

    // ASSERT
    expect(repository.findOne).toHaveBeenCalledWith({
      where: { id_persona: persona.id_persona },
    });
    expect(resultado).toEqual(persona);
  });

  it('C06: rechaza un ID que no existe', async () => {
    // ARRANGE
    repository.findOne.mockResolvedValue(null);

    // ACT + ASSERT
    await expect(service.findOne(ID_INEXISTENTE)).rejects.toThrow(
      NotFoundException,
    );
    expect(repository.findOne).toHaveBeenCalledWith({
      where: { id_persona: ID_INEXISTENTE },
    });
  });

  // --------------------------------------------------------------- update
  it('C07: actualiza solo los campos enviados', async () => {
    // ARRANGE
    const encontrada = new Persona();
    Object.assign(encontrada, persona);
    const cambios: UpdatePersonaDto = { telefono: '0989898980' };
    repository.findOne.mockResolvedValue(encontrada);
    repository.save.mockImplementation((valor: Persona) =>
      Promise.resolve(valor),
    );

    // ACT
    const resultado = await service.update(persona.id_persona, cambios);

    // ASSERT
    expect(repository.save).toHaveBeenCalledWith(encontrada);
    expect(resultado.telefono).toBe('0989898980');
    expect(resultado.nombres).toBe(persona.nombres);
    expect(resultado.correo).toBe(persona.correo);
  });

  it('C08: no actualiza ni guarda si la persona no existe', async () => {
    // ARRANGE
    repository.findOne.mockResolvedValue(null);

    // ACT + ASSERT
    await expect(
      service.update(ID_INEXISTENTE, { telefono: '0989898980' }),
    ).rejects.toThrow(NotFoundException);
    expect(repository.save).not.toHaveBeenCalled();
  });

  // --------------------------------------------------------------- remove
  it('C09: elimina la persona encontrada y devuelve su ID', async () => {
    // ARRANGE
    repository.findOne.mockResolvedValue(persona);
    repository.remove.mockResolvedValue(persona);

    // ACT
    const resultado = await service.remove(persona.id_persona);

    // ASSERT
    expect(repository.remove).toHaveBeenCalledWith(persona);
    expect(resultado).toEqual({ eliminada: persona.id_persona });
  });

  it('C10: no elimina nada si la persona no existe', async () => {
    // ARRANGE
    repository.findOne.mockResolvedValue(null);

    // ACT + ASSERT
    await expect(service.remove(ID_INEXISTENTE)).rejects.toThrow(
      NotFoundException,
    );
    expect(repository.remove).not.toHaveBeenCalled();
  });
});