// src/modules/auth/auth.service.ts
import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

type SafeUser = {
  id: number;
  email: string;
  role_code?: string;
  // support either firstName/lastName or firstname/lastname coming from your entity
  firstName?: string;
  lastName?: string;
  firstname?: string;
  lastname?: string;
  phone?: string | null;
  image?: string | null;
};

@Injectable()
export class AuthService {
  constructor(
    private users: UsersService,
    private jwt: JwtService,
    private cfg: ConfigService,
  ) {}

  async validateUser(email: string, pass: string): Promise<SafeUser | null> {
    const e = email.trim().toLowerCase();
    const user = await this.users.findByEmailWithPassword(e);
    if (!user) return null;

    const ok = await bcrypt.compare(pass, (user as any).password);
    if (!ok) return null;

    // Strip password and return a safe, minimal user snapshot
    const { password, ...safe } = user as any;
    return safe as SafeUser;
  }

  /** JWT payload — include role_code so RBAC can work from the token */
  private payload(user: SafeUser) {
    return {
      sub: user.id,
      email: user.email,
      role_code: (user as any).role_code ?? undefined,
      // names are optional in token; include if you want them in frontend quickly
      firstname: (user as any).firstname ?? (user as any).firstName ?? undefined,
      lastname: (user as any).lastname ?? (user as any).lastName ?? undefined,
    };
  }

  async signAccessToken(user: SafeUser) {
    return this.jwt.signAsync(this.payload(user), {
      secret: this.cfg.get<string>('JWT_ACCESS_SECRET'),
      expiresIn: this.cfg.get<string>('JWT_ACCESS_EXPIRES') || '1h',
    });
  }

  async signRefreshToken(user: SafeUser) {
    // Use config; don’t hardcode
    const refreshSecret =
      this.cfg.get<string>('JWT_REFRESH_SECRET') || 'dev_refresh_secret_change_me';
    return this.jwt.signAsync(this.payload(user), {
      secret: refreshSecret,
      expiresIn: this.cfg.get<string>('JWT_REFRESH_EXPIRES') || '7d',
    });
  }

  async login(user: SafeUser) {
    // user here is what LocalStrategy/JwtStrategy returns from validate()
    // Ensure we don’t leak password even if upstream changed
    const safeUser: SafeUser = {
      id: user.id,
      email: user.email,
      role_code: (user as any).role_code,
      firstname: (user as any).firstname ?? (user as any).firstName,
      lastname: (user as any).lastname ?? (user as any).lastName,
      phone: (user as any).phone ?? null,
      image: (user as any).image ?? null,
    };

    const access_token = await this.signAccessToken(safeUser);
    const refresh_token = await this.signRefreshToken(safeUser);

    return {
      user: safeUser,
      access_token,
      refresh_token,
    };
  }
}
