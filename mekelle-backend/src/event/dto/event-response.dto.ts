import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EventStatus } from '../../generated/prisma/client';

/** Shape the API returns for an event — mirrors the `Event` model. */
export class EventResponseDto {
  @ApiProperty({ example: 'cm9evt0000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ example: 'Weekly Art Critique Circle' })
  title: string;

  @ApiProperty({ example: 'weekly-art-critique-circle' })
  slug: string;

  @ApiPropertyOptional({ example: 'An open critique session for local artists.', nullable: true })
  description: string | null;

  @ApiPropertyOptional({ example: 'Mekelle Cultural Center', nullable: true })
  location: string | null;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/events/critique.jpg', nullable: true })
  coverImage: string | null;

  @ApiProperty({ example: '2026-11-01T18:00:00.000Z', format: 'date-time' })
  startsAt: Date;

  @ApiPropertyOptional({ example: '2026-11-01T20:00:00.000Z', format: 'date-time', nullable: true })
  endsAt: Date | null;

  @ApiProperty({ enum: EventStatus, example: EventStatus.UPCOMING })
  status: EventStatus;

  @ApiProperty({ example: 'cm9admin000u8s8p2h9a1bc', description: 'ID of the admin who created it' })
  createdById: string;

  @ApiProperty({ example: '2026-06-10T12:00:00.000Z', format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ example: '2026-06-10T12:00:00.000Z', format: 'date-time' })
  updatedAt: Date;
}
