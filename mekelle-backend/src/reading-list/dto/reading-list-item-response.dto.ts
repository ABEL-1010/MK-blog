import { ApiProperty } from '@nestjs/swagger';

/** The saved-article join row returned when saving to the reading list. */
export class ReadingListItemResponseDto {
  @ApiProperty({ example: 'cm9rli0000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ example: 'cm9user000u8s8p2h9a1bc', description: 'Owner of the reading list' })
  userId: string;

  @ApiProperty({ example: 'cm9art0000u8s8p2h9a1bc', description: 'Saved article ID' })
  articleId: string;

  @ApiProperty({ example: '2026-06-10T12:00:00.000Z', format: 'date-time' })
  createdAt: Date;
}
