import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from '../user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Exceptions } from '../../common/exceptions/http-exceptions';

@Injectable()
export class FindOneByGoogleIdProvider {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  public async findOneByGoogleId(googleId: string): Promise<User> {
    const user = await this.usersRepository.findOneBy({ googleId });
    if (!user) {
      throw Exceptions.notFound('User', googleId);
    }
    return user;
  }
}
