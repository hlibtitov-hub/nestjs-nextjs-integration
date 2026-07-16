import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { AuthenticatedUser as AuthenticatedUserPayload } from '../interfaces/authenticated-user.interface';

export const AuthenticatedUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedUserPayload => {
    const request = ctx
      .switchToHttp()
      .getRequest<Request & { user: AuthenticatedUserPayload }>();
    return request.user;
  },
);
