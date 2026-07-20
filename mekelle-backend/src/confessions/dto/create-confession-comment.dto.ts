import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateConfessionCommentDto {
  @ApiProperty({
    example: "The shelf is a wishlist, not a résumé. You're fine.",
    minLength: 1,
    maxLength: 500,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  text: string;
}
