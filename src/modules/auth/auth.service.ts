import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async verifyFirebaseToken(firebaseUid: string, phoneNumber: string): Promise<string> {
    let user = await this.usersRepository.findOne({
      where: { firebaseUid },
    });

    if (!user) {
      user = await this.usersRepository.create({
        firebaseUid,
        phoneNumber,
        phoneVerified: true,
        status: 'active',
        role: 'user',
      });
      await this.usersRepository.save(user);
    }

    const token = this.jwtService.sign(
      {
        sub: user.id,
        phoneNumber: user.phoneNumber,
        role: user.role,
      },
      { expiresIn: '24h' },
    );

    return token;
  }

  async getUserFromToken(token: string): Promise<any> {
    return this.jwtService.verify(token);
  }
}
