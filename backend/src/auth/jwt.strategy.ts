import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { DataSource, Repository } from 'typeorm';
import { Usuario } from './entities/usuario.entity.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly config: ConfigService,
    @InjectRepository(Usuario)
    private readonly usuarios: Repository<Usuario>,
    private readonly db: DataSource,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }
async validate(payload: { sub: string; username: string }) {
    const usuario = await this.usuarios.findOneBy({ id_usuario: payload.sub });
    if (!usuario || !usuario.estado || !usuario.correo_verificado) {
      throw new UnauthorizedException('Usuario no autorizado o no encontrado');
    }
    return usuario;
  }
}
