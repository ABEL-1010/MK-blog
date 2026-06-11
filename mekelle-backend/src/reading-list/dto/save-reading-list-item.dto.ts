import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class SaveReadingListItemDto {
  @ApiProperty({
    example: 'cm9art0000u8s8p2h9a1bc',
    description: 'ID of the article to save for later',
  })
  @IsString()
  articleId: string;
}
