import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
import { Role } from '../../generated/prisma/client';

/** Admin update of a user — assign a role and/or ban status. */
export class UpdateUserDto {
  @ApiPropertyOptional({ enum: Role, description: 'Role to assign (ADMIN, WRITER or PUBLIC)' })
  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  @ApiPropertyOptional({ example: false, description: 'Whether the user is banned' })
  @IsOptional()
  @IsBoolean()
  banned?: boolean;
}
