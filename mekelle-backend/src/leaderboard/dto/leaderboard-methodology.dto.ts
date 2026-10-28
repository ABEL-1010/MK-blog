import { ApiProperty } from '@nestjs/swagger';

export type LeaderboardMetricKey =
  | 'articles'
  | 'views'
  | 'saveRate'
  | 'comments';

export class LeaderboardMetricDto {
  @ApiProperty({
    enum: ['articles', 'views', 'saveRate', 'comments'],
    description: 'Same key as in each entry’s zScores',
  })
  key: LeaderboardMetricKey;

  @ApiProperty({ example: 'Published articles' })
  label: string;

  @ApiProperty({
    example: 0.4,
    description: 'Weight of this metric’s z-score in the final score',
  })
  weight: number;

  @ApiProperty({
    example: 'log(1 + views)',
    description: 'The value that is standardized into a z-score',
  })
  transform: string;

  @ApiProperty({ description: 'Why the metric is measured this way' })
  description: string;
}

export class LeaderboardStepDto {
  @ApiProperty({ example: 'Standardize' })
  title: string;

  @ApiProperty({ example: 'z = (x − mean) / standard deviation' })
  formula: string;

  @ApiProperty()
  description: string;
}

export class LeaderboardFallbackDto {
  @ApiProperty({ example: 'points = articles × 10 + comments × 1' })
  formula: string;

  @ApiProperty({ example: 10 })
  articlePoints: number;

  @ApiProperty({ example: 1 })
  commentPoints: number;

  @ApiProperty()
  description: string;
}

export class LeaderboardMethodologyDto {
  @ApiProperty({ example: 'score = Σ weight × z-score' })
  formula: string;

  @ApiProperty({
    example: 0.95,
    description: 'Confidence level of the Wilson interval',
  })
  confidence: number;

  @ApiProperty({ type: LeaderboardMetricDto, isArray: true })
  metrics: LeaderboardMetricDto[];

  @ApiProperty({ type: LeaderboardStepDto, isArray: true })
  steps: LeaderboardStepDto[];

  @ApiProperty({ type: LeaderboardFallbackDto })
  fallback: LeaderboardFallbackDto;

  @ApiProperty({
    example: 'Writers and admins with at least 1 point',
    description: 'Who appears on the board',
  })
  eligibility: string;

  @ApiProperty({ example: 50, description: 'Maximum number of entries shown' })
  maxEntries: number;
}
