import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { EventStatus } from '../../generated/prisma/client';

/**
 * Shape for POST /events. The `createdBy` user is taken from the authenticated
 * (admin) session, not the request body.
 *
 * `startsAt` / `endsAt` use @Type(() => Date) so the incoming ISO string is
 * transformed into a real Date before validation — Prisma needs a Date.
 */
export class CreateEventDto {
  @ApiProperty({ example: 'Weekly Art Critique Circle', minLength: 2, maxLength: 120 })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  title: string;

  @ApiProperty({
    example: 'weekly-art-critique-circle',
    minLength: 2,
    maxLength: 160,
    description: 'URL-friendly identifier (lowercase letters, numbers and hyphens)',
  })
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug must be lowercase letters, numbers and hyphens',
  })
  slug: string;

  @ApiPropertyOptional({ example: 'An open critique session for local artists.', maxLength: 2000 })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiPropertyOptional({ example: 'Mekelle Cultural Center', maxLength: 200 })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  location?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/events/critique.jpg' })
  @IsOptional()
  @IsString()
  @MaxLength(2048)
  coverImage?: string;

  @ApiProperty({ example: '2026-11-01T18:00:00.000Z', format: 'date-time' })
  @Type(() => Date)
  @IsDate()
  startsAt: Date;

  @ApiPropertyOptional({ example: '2026-11-01T20:00:00.000Z', format: 'date-time' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  endsAt?: Date;

  @ApiPropertyOptional({
    enum: EventStatus,
    default: EventStatus.UPCOMING,
    description: 'Lifecycle state of the event',
  })
  @IsOptional()
  @IsEnum(EventStatus)
  status?: EventStatus;
}
