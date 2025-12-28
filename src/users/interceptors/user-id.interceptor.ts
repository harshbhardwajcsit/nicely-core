import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class UserIdInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    // Extract userId from authenticated user (set by FirebaseAuthGuard)
    if (request.user && request.user.uid) {
      request.userId = request.user.uid;
    }
    return next.handle();
  }
}

