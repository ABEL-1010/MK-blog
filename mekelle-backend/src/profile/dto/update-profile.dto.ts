import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

/** Fields a user can edit on their own profile. All optional (partial update). */
export class UpdateProfileDto {
  @ApiPropertyOptional({
    example: 'Brave_Cedar_4821',
    minLength: 3,
    maxLength: 30,
    description:
      'Your unique display name (Reddit-style). Letters, numbers, underscores and hyphens only.',
  })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(30)
  @Matches(/^[A-Za-z0-9_-]+$/, {
    message: 'name must use only letters, numbers, underscores and hyphens',
  })
  name?: string;

  @ApiPropertyOptional({
    example: 'mekelle_writer',
    minLength: 3,
    maxLength: 30,
    description: 'Public handle (lowercase letters, numbers and underscores)',
  })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(30)
  @Matches(/^[a-z0-9_]+$/, {
    message: 'username must be lowercase letters, numbers and underscores',
  })
  username?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/avatars/1.jpg', maxLength: 2048 })
  @IsOptional()
  @IsString()
  @MaxLength(2048)
  image?: string;

  @ApiPropertyOptional({ example: 'Writer & film critic', maxLength: 120 })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  headline?: string;

  @ApiPropertyOptional({ example: 'Words about film, music and books.', maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;

  @ApiPropertyOptional({ example: 'Mekelle, Ethiopia', maxLength: 120 })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  location?: string;

  @ApiPropertyOptional({ example: 'https://example.com', maxLength: 200 })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string;

  @ApiPropertyOptional({ example: 'mekellewriter', maxLength: 50 })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  twitter?: string;

  @ApiPropertyOptional({ example: 'mekellewriter', maxLength: 50 })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  instagram?: string;
}
