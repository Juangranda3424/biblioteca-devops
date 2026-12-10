import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { PersonaService } from './persona.service.js';
import { Persona } from './entities/persona.entity.js';
import { CreatePersonaDto } from './dto/create-persona.dto.js';

describe('PersonaService - Pruebas de Integración (PostgreSQL)', () => {
  let service: PersonaService;
  let dataSource: DataSource;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: '127.0.0.1',
          port: 5435,
          username: 'biblioteca_test',
          password: process.env.DB_TEST_PASSWORD,
          database: 'biblioteca_test_db',
          entities: [Persona],
          synchronize: true,
        }),
        TypeOrmModule.forFeature([Persona]),
      ],
      providers: [PersonaService],
    }).compile();

    service = module.get<PersonaService>(PersonaService);
    dataSource = module.get<DataSource>(DataSource);
  });

  afterAll(async () => {
    if (dataSource && dataSource.isInitialized) {
      await dataSource.destroy();
    }
  });

  beforeEach(async () => {
    await dataSource.getRepository(Persona).clear();
  });

  it('debe crear y consultar una persona directamente en PostgreSQL', async () => {
    const dto: CreatePersonaDto = {
      nombres: 'Carlos',
      apellidos: 'Mendoza',
      identificacion: '1712345678',
      correo: 'carlos.integracion@example.com',
      telefono: '0998765432',
    };

    const creada = await service.create(dto);
    expect(creada.id_persona).toBeDefined();

    const encontrada = await service.findOne(creada.id_persona);
    expect(encontrada.identificacion).toBe('1712345678');
    expect(encontrada.nombres).toBe('Carlos');
  });

  it('debe actualizar y eliminar la persona en PostgreSQL', async () => {
    const creada = await service.create({
      nombres: 'Lucia',
      apellidos: 'Torres',
      identificacion: '1798765432',
      correo: 'lucia.integracion@example.com',
      telefono: '0981112233',
    });

    const actualizada = await service.update(creada.id_persona, {
      telefono: '0989998877',
    });
    expect(actualizada.telefono).toBe('0989998877');

    const eliminada = await service.remove(creada.id_persona);
    expect(eliminada).toEqual({ eliminada: creada.id_persona });
  });
});