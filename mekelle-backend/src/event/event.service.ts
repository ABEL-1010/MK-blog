import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Event, Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';

@Injectable()
export class EventService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<Event[]> {
    // Soonest-starting first — drives the "upcoming events" list.
    return this.prisma.event.findMany({ orderBy: { startsAt: 'asc' } });
  }

  async findOne(id: string): Promise<Event> {
    const event = await this.prisma.event.findUnique({ where: { id } });
    if (!event) {
      throw new NotFoundException(`Event ${id} not found`);
    }
    return event;
  }

  async create(createdById: string, dto: CreateEventDto): Promise<Event> {
    try {
      return await this.prisma.event.create({
        data: {
          ...dto,
          createdBy: { connect: { id: createdById } },
        },
      });
    } catch (error) {
      throw this.mapWriteError(error);
    }
  }

  async update(id: string, dto: UpdateEventDto): Promise<Event> {
    await this.findOne(id);
    try {
      return await this.prisma.event.update({ where: { id }, data: dto });
    } catch (error) {
      throw this.mapWriteError(error);
    }
  }

  async remove(id: string): Promise<Event> {
    await this.findOne(id);
    return this.prisma.event.delete({ where: { id } });
  }

  private mapWriteError(error: unknown): unknown {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        return new ConflictException('An event with this slug already exists');
      }
      if (error.code === 'P2025') {
        return new BadRequestException('Referenced creator does not exist');
      }
    }
    return error;
  }
}
