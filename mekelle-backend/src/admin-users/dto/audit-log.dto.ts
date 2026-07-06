import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AuditAction } from '../../generated/prisma/client';

export class AuditLogDto {
  @ApiProperty({ example: 'cm9aud0000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ enum: AuditAction, example: AuditAction.SIGN_IN })
  action: AuditAction;

  @ApiPropertyOptional({ example: 'cm9user000u8s8p2h9a1bc', nullable: true })
  actorId: string | null;

  @ApiPropertyOptional({ example: 'Mekelle Admin', nullable: true })
  actorName: string | null;

  @ApiPropertyOptional({ example: 'PUBLIC → ADMIN', nullable: true })
  detail: string | null;

  @ApiPropertyOptional({ example: '196.189.0.1', nullable: true })
  ip: string | null;

  @ApiProperty({ example: '2026-06-28T12:00:00.000Z', format: 'date-time' })
  createdAt: Date;
}
