import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  async login(email: string, password: string) {
    // Demo credential check; replaceable with DB User repository lookup
    if (email === 'engineer@rtds.in' && password === 'Cloud@2026') {
      const payload = { sub: 'usr_01', email, role: 'cloud_admin' };
      return {
        accessToken: this.jwtService.sign(payload),
        user: payload,
      };
    }
    throw new UnauthorizedException('Invalid credentials');
  }
}
