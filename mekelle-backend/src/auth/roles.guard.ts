import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Role } from '../generated/prisma/client';
import { ROLES_KEY } from './auth.decorators';

/**
 * Enforces `@Roles(...)`. Runs after AuthGuard, so `request.user` is set.
 * A user's `role` is a comma-separated string (Better Auth admin plugin), so a
 * user can hold several roles; access is granted if any matches.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const { user } = context.switchToHttp().getRequest();
    const userRoles = String(user?.role ?? '')
      .split(',')
      .map((role) => role.trim())
      .filter(Boolean);

    if (!user || !userRoles.some((role) => requiredRoles.includes(role as Role))) {
      throw new ForbiddenException('Insufficient permissions');
    }
    return true;
  }
}
