import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DataSource } from 'typeorm';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly dataSource: DataSource,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const permitidos = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!permitidos?.length) return true;

    const request = context.switchToHttp().getRequest();
    const usuario = request.user as
      | { id?: string; sub?: string; id_usuario?: string; roles?: string[] }
      | undefined;

    const userId = usuario?.id ?? usuario?.sub ?? usuario?.id_usuario;

    let rolesVigentes: string[] = usuario?.roles ?? [];

    if (userId) {
      const filas: Array<{ nombre: string }> = await this.dataSource.query(
        `SELECT r.nombre
         FROM usuario_rol ur
         INNER JOIN rol r ON r.id_rol = ur.id_rol
         WHERE ur.id_usuario = $1`,
        [userId],
      );
      rolesVigentes = filas.map((f) => f.nombre);
    }

    if (permitidos.some((rol) => rolesVigentes.includes(rol))) return true;
    throw new ForbiddenException('Permiso insuficiente');
  }
}