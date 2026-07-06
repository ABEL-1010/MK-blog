import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({ example: 'Loved this piece — the section on exile really landed.', minLength: 1, maxLength: 2000 })
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  body: string;

  @ApiPropertyOptional({
    example: 'cm9cmt0000u8s8p2h9a1bc',
    description: 'ID of the comment being replied to (omit for a top-level comment)',
  })
  @IsOptional()
  @IsString()
  parentId?: string;
}
