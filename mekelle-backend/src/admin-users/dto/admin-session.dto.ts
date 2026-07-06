import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class SessionUserDto {
  @ApiProperty({ example: 'cm9user000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ example: 'Mekelle Writer' })
  name: string;

  @ApiProperty({ example: 'writer@mekelle.local' })
  email: string;

  @ApiProperty({ example: 'WRITER' })
  role: string;

  @ApiPropertyOptional({ nullable: true })
  image: string | null;
}

/** A user login session (no token exposed). */
export class AdminSessionDto {
  @ApiProperty({ example: 'cm9sess000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ type: SessionUserDto })
  user: SessionUserDto;

  @ApiPropertyOptional({ example: '196.189.0.1', nullable: true })
  ipAddress: string | null;

  @ApiPropertyOptional({ example: 'Mozilla/5.0 …', nullable: true })
  userAgent: string | null;

  @ApiPropertyOptional({ example: null, nullable: true, description: 'Admin id if impersonating' })
  impersonatedBy: string | null;

  @ApiProperty({ example: '2026-06-28T12:00:00.000Z', format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ example: '2026-07-05T12:00:00.000Z', format: 'date-time' })
  expiresAt: Date;
}
