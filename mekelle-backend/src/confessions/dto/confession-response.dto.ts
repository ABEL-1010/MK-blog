import { ApiProperty } from '@nestjs/swagger';

export class ConfessionCommentDto {
  @ApiProperty({ example: 'cm9ccm0000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ example: "The shelf is a wishlist, not a résumé." })
  text: string;

  @ApiProperty({ example: '2026-07-20T12:00:00.000Z', format: 'date-time' })
  createdAt: Date;
}

export class ConfessionResponseDto {
  @ApiProperty({ example: 'cm9cnf0000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ example: 'I pretend to have read half the books on my shelf.' })
  text: string;

  @ApiProperty({ example: '2026-07-20T12:00:00.000Z', format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ type: ConfessionCommentDto, isArray: true, description: 'Comments, oldest first' })
  comments: ConfessionCommentDto[];
}
