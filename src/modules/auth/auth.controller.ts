import { Controller, Post, Body, HttpException, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';

class VerifyTokenDto {
  firebaseUid: string;
  phoneNumber: string;
}

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('verify')
  async verifyToken(@Body() dto: VerifyTokenDto): Promise<{ accessToken: string }> {
    try {
      const token = await this.authService.verifyFirebaseToken(
        dto.firebaseUid,
        dto.phoneNumber,
      );
      return { accessToken: token };
    } catch (error) {
      throw new HttpException('Authentication failed', HttpStatus.UNAUTHORIZED);
    }
  }
}
