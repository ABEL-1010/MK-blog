import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/auth.decorators';
import { LeaderboardService } from './leaderboard.service';
import { LeaderboardEntryDto } from './dto/leaderboard-entry.dto';
import { LeaderboardMethodologyDto } from './dto/leaderboard-methodology.dto';

@ApiTags('Leaderboard')
@Controller('v1/leaderboard')
export class LeaderboardController {
  constructor(private readonly leaderboard: LeaderboardService) {}

  @Get()
  @Public()
  @ApiOperation({
    summary: 'Author leaderboard',
    description:
      'Top authors ranked by the ML service (z-scored articles, views, comments received and Wilson-bounded save rate). Falls back to points (articles×10 + comments×1) when the ML service is unavailable; see rankingMethod.',
  })
  @ApiOkResponse({ type: LeaderboardEntryDto, isArray: true })
  list() {
    return this.leaderboard.list();
  }

  @Get('methodology')
  @Public()
  @ApiOperation({
    summary: 'How the leaderboard is ranked',
    description:
      'Weights, confidence level and formulas behind the ranking, built from the same constants the ranking uses.',
  })
  @ApiOkResponse({ type: LeaderboardMethodologyDto })
  methodology(): LeaderboardMethodologyDto {
    return this.leaderboard.methodology();
  }
}
