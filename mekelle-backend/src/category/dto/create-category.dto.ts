import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({
    example: 'Film',
    minLength: 2,
    maxLength: 60,
    description: 'Display name of the category',
  })
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  name: string;

  @ApiProperty({
    example: 'film',
    minLength: 2,
    maxLength: 80,
    description: 'URL-friendly identifier (lowercase letters, numbers and hyphens)',
  })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug must be lowercase letters, numbers and hyphens (e.g. "film-reviews")',
  })
  slug: string;

  @ApiPropertyOptional({
    example: 'Reviews and essays about cinema.',
    maxLength: 280,
    description: 'Short description shown on category pages',
  })
  @IsOptional()
  @IsString()
  @MaxLength(280)
  description?: string;
}
