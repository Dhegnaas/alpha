import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private cfg: ConfigService) {
    const secret = 'dev_access_secret_change_me';
    // const secret = cfg.get<string>('dev_access_secret_change_me');
    if (!secret) {
      throw new Error('JWT_ACCESS_SECRET is not defined in .env');
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

// src/modules/auth/strategies/jwt.strategy.ts (example)
async validate(payload: { sub: number; email: string; role_code?: string; firstname?: string; lastname?: string }) {
  // You can also reload from DB here if you want role changes to apply immediately
  return {
    id: payload.sub,
    email: payload.email,
    role_code: payload.role_code,        // <-- IMPORTANT for RBAC
    firstname: payload.firstname,
    lastname: payload.lastname,
  };
}


}
