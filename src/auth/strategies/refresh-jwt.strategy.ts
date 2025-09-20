// src/auth/strategies/refresh-jwt.strategy.ts
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RefreshJwtStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(cfg: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      // secretOrKey: cfg.getOrThrow<string>('JWT_REFRESH_SECRET'), // <- always string
      secretOrKey:'dev_refresh_secret_change_me', // <- always string
    });
  }

  async validate(payload: any) {
    return { id: payload.sub, email: payload.email, firstname: payload.firstname, lastname: payload.lastname };
  }
}
