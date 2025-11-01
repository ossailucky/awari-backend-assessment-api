import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const ctx = GqlExecutionContext.create(context);
    const { req } = ctx.getContext();
    
    // Mock authentication: Check for X-User-Id header
    const userId = req.headers['x-user-id'];
    
    if (!userId) {
      throw new UnauthorizedException('Missing X-User-Id header. Please provide a valid user ID.');
    }
    
    // Attach user ID to request for use in resolvers
    req.user = { id: userId };
    
    return true;
  }
}

// Decorator to get current user in resolvers
import { createParamDecorator, ExecutionContext as ExecContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (data: unknown, context: ExecContext) => {
    const ctx = GqlExecutionContext.create(context);
    const { req } = ctx.getContext();
    return req.user;
  },
);