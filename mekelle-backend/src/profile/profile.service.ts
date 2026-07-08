import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

const PROFILE_SELECT = {
  id: true,
  name: true,
  email: true,
  image: true,
  username: true,
  headline: true,
  bio: true,
  location: true,
  website: true,
  twitter: true,
  instagram: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async findProfile(userId: string) {
    const profile = await this.prisma.user.findUnique({
      where: { id: userId },
      select: PROFILE_SELECT,
    });
    if (!profile) {
      throw new NotFoundException('Profile not found');
    }
    return profile;
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    try {
      return await this.prisma.user.update({
        where: { id: userId },
        data: dto,
        select: PROFILE_SELECT,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        // Report which unique field collided. `name` and `username` are both
        // unique, so a generic message would be misleading. Check username
        // first, since "username" contains the substring "name".
        const target = error.meta?.target;
        const hit = (Array.isArray(target) ? target.map(String) : [String(target ?? '')]).join(',');
        const field = hit.includes('username') ? 'username' : 'name';
        throw new ConflictException(`That ${field} is already taken`);
      }
      throw error;
    }
  }
}
