import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser, Public, Roles } from '../auth/auth.decorators';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { EventService } from './event.service';
import { CreateEventDto } from './dto/create-event.dto';
import { EventResponseDto } from './dto/event-response.dto';
import { UpdateEventDto } from './dto/update-event.dto';

@ApiTags('Content / Events')
@Controller('v1/events')
export class EventController {
  constructor(private readonly events: EventService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'List events', description: 'Returns all events, soonest first.' })
  @ApiOkResponse({ type: EventResponseDto, isArray: true, description: 'All events' })
  findAll() {
    return this.events.findAll();
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get event', description: 'Returns one event by ID.' })
  @ApiParam({ name: 'id', type: String, example: 'cm9evt0000u8s8p2h9a1bc' })
  @ApiOkResponse({ type: EventResponseDto, description: 'Event found' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Event was not found' })
  findOne(@Param('id') id: string) {
    return this.events.findOne(id);
  }

  @Post()
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Create event', description: 'Creates an event. Admin only.' })
  @ApiCreatedResponse({ type: EventResponseDto, description: 'Event created' })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Validation failed' })
  @ApiConflictResponse({ type: ErrorResponseDto, description: 'Slug already exists' })
  create(@CurrentUser('id') createdById: string, @Body() dto: CreateEventDto) {
    return this.events.create(createdById, dto);
  }

  @Patch(':id')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Update event', description: 'Partially updates an event. Admin only.' })
  @ApiParam({ name: 'id', type: String, example: 'cm9evt0000u8s8p2h9a1bc' })
  @ApiOkResponse({ type: EventResponseDto, description: 'Event updated' })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Validation failed' })
  @ApiConflictResponse({ type: ErrorResponseDto, description: 'Slug already exists' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Event was not found' })
  update(@Param('id') id: string, @Body() dto: UpdateEventDto) {
    return this.events.update(id, dto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Delete event', description: 'Deletes an event by ID. Admin only.' })
  @ApiParam({ name: 'id', type: String, example: 'cm9evt0000u8s8p2h9a1bc' })
  @ApiOkResponse({ type: EventResponseDto, description: 'Event deleted' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Event was not found' })
  remove(@Param('id') id: string) {
    return this.events.remove(id);
  }
}
