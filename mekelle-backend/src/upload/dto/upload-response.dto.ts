import { ApiProperty } from '@nestjs/swagger';

export class UploadResponseDto {
  @ApiProperty({
    example: 'https://images.example.com/images/2026/ab12cd34.webp',
    description: 'Public URL of the stored image',
  })
  url: string;
}
