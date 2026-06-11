import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ErrorResponseDto {
  @ApiProperty({ example: 400, description: 'HTTP status code' })
  statusCode: number;

  @ApiProperty({
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
    example: 'Category not found',
    description: 'Error message returned by NestJS',
  })
  message: string | string[];

  @ApiPropertyOptional({ example: 'Bad Request', description: 'HTTP error label' })
  error?: string;

  constructor(statusCode: number, message: string | string[], error?: string) {
    this.statusCode = statusCode;
    this.message = message;
    this.error = error;
  }
}
