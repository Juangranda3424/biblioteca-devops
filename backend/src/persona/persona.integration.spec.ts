import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { PersonaService } from './persona.service.js';
import { Persona } from './entities/persona.entity.js';
import { CreatePersonaDto } from './dto/create-persona.dto.js';

describe('PersonaService - Pruebas de Integración (PostgreSQL)', () => {
  let modulo: TestingModule;
  let service: PersonaService;
  let dataSource: DataSource;

  beforeAll(async () => {
    const password = process.env.DB_TEST_PASSWORD;

    if (!password) {
      throw new Error('Falta DB_TEST_PASSWORD');
    }

    modulo = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: process.env.DB_TEST_HOST ?? '127.0.0.1',
          port: Number(process.env.DB_TEST_PORT ?? 5435),
          username: process.env.DB_TEST_USER ?? 'biblioteca_test',
          password,
          database: process.env.DB_TEST_NAME ?? 'biblioteca_test_db',
          entities: [Persona],
          synchronize: true,
          retryAttempts: 1,
        }),
        TypeOrmModule.forFeature([Persona]),
      ],
      providers: [PersonaService],
    }).compile();

    service = modulo.get<PersonaService>(PersonaService);
    dataSource = modulo.get<DataSource>(DataSource);
  }, 30000);

  afterAll(async () => {
    if (modulo) {
      await modulo.close();
    }
  });

  beforeEach(async () => {
    await dataSource.getRepository(Persona).createQueryBuilder().delete().execute();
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