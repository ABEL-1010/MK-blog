import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class CommentAuthorDto {
  @ApiProperty({ example: 'cm9user000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ example: 'Mekelle Reader' })
  name: string;

  @ApiPropertyOptional({ nullable: true })
  image: string | null;

  @ApiPropertyOptional({ nullable: true })
  username: string | null;
}

export class CommentResponseDto {
  @ApiProperty({ example: 'cm9cmt0000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ example: 'Loved this piece.' })
  body: string;

  @ApiProperty({ type: CommentAuthorDto })
  author: CommentAuthorDto;

  @ApiPropertyOptional({ example: null, nullable: true, description: 'Parent comment id, if a reply' })
  parentId: string | null;

  @ApiProperty({ type: () => CommentResponseDto, isArray: true, description: 'Replies (one level deep)' })
  replies: CommentResponseDto[];

  @ApiProperty({ example: '2026-06-28T12:00:00.000Z', format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ example: '2026-06-28T12:00:00.000Z', format: 'date-time' })
  updatedAt: Date;
}
