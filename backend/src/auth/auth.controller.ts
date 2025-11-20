import { Controller, Post, Body, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';


@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) {}

  @Post('login')
  async login(@Body() loginDto: { email: string; password: string }) {
      return this.authService.login(loginDto);
  }

  @Post('refresh')
  async refresh(@Body() refreshDto: { refresh_token: string }) {
      return this.authService.refreshToken(refreshDto.refresh_token);
  }

}