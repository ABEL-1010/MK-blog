import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/auth.decorators';
import { LeaderboardService } from './leaderboard.service';
import { LeaderboardEntryDto } from './dto/leaderboard-entry.dto';

@ApiTags('Leaderboard')
@Controller('v1/leaderboard')
export class LeaderboardController {
  constructor(private readonly leaderboard: LeaderboardService) {}

  @Get()
  @Public()
  @ApiOperation({
    summary: 'Author leaderboard',
    description: 'Top authors ranked by points (published articles + comments).',
  })
  @ApiOkResponse({ type: LeaderboardEntryDto, isArray: true })
  list() {
    return this.leaderboard.list();
  }
}
