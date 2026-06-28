import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class MessageSenderDto {
  @ApiProperty({ example: 'cm9user000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ example: 'Mekelle Writer' })
  name: string;

  @ApiPropertyOptional({ nullable: true })
  image: string | null;
}

export class MessageResponseDto {
  @ApiProperty({ example: 'cm9msg0000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ example: 'Could you feature my latest piece?' })
  body: string;

  @ApiProperty({ example: false, description: 'True if written by an admin' })
  fromAdmin: boolean;

  @ApiProperty({ type: MessageSenderDto })
  sender: MessageSenderDto;

  @ApiPropertyOptional({ example: null, nullable: true, format: 'date-time' })
  readAt: Date | null;

  @ApiProperty({ example: '2026-06-17T12:00:00.000Z', format: 'date-time' })
  createdAt: Date;
}

export class MessageThreadSummaryDto {
  @ApiProperty({ type: MessageSenderDto, description: 'The writer who owns the thread' })
  user: MessageSenderDto & { email: string };

  @ApiPropertyOptional({ description: 'Most recent message preview', nullable: true })
  lastMessage: { body: string; fromAdmin: boolean; createdAt: Date } | null;

  @ApiProperty({ example: 2, description: 'Unread writer messages' })
  unread: number;
}
