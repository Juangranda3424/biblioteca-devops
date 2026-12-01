import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreatePersonaDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombres!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  apellidos!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  identificacion!: string;

  @IsEmail({}, { message: 'correo debe tener un formato válido' })
  @MaxLength(150)
  correo!: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  @Matches(/^[0-9+\-\s]{7,20}$/, {
    message: 'telefono debe tener entre 7 y 20 caracteres numéricos',
  })
  telefono?: string;

  @IsOptional()
  @IsBoolean()
  estado?: boolean;
}
