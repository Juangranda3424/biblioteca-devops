import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRolDto } from './dto/create-rol.dto.js';
import { Rol } from './entities/rol.entity.js';
import { RolService } from './rol.service.js';

describe('RolService - Integración', () => {
  let modulo: TestingModule;
  let service: RolService;
  let repo: Repository<Rol>;

  const ejemplo = (): CreateRolDto => ({
    nombre: 'Administrador',
    descripcion: 'Gestiona el sistema',
    estado: true,
  });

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
          entities: [Rol],
          synchronize: true,
          retryAttempts: 1,
        }),
        TypeOrmModule.forFeature([Rol]),
      ],
      providers: [RolService],
    }).compile();

    service = modulo.get<RolService>(RolService);
    repo = modulo.get<Repository<Rol>>(getRepositoryToken(Rol));
  }, 30000);

  beforeEach(async () => {
    // delete({}) evita problemas de FK que sí da TRUNCATE (repo.clear())
    await repo.createQueryBuilder().delete().execute();
  });

  afterAll(async () => {
    if (modulo) {
      await modulo.close();
    }
  });

  it('guarda el rol en PostgreSQL', async () => {
    const dto = ejemplo();
    const resultado = await service.create(dto);
    const guardado = await repo.findOneBy({ id_rol: resultado.id_rol });

    expect(resultado.id_rol).toBeDefined();
    expect(guardado).not.toBeNull();
    expect(guardado).toMatchObject(dto);
    expect(await repo.count()).toBe(1);
  });

  it('rechaza nombres de rol duplicados', async () => {
    const dto = ejemplo();
    await service.create(dto);

    await expect(
      service.create({ ...dto, descripcion: 'Otro detalle' }),
    ).rejects.toMatchObject({
      driverError: { code: '23505' },
    });

    expect(await repo.count()).toBe(1);
  });
});