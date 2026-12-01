import { UsersController } from './users.controller';
import { UsersService } from './providers/users.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import profileConfig from './config/profile.config';
import { PasswordService } from '../common/security/password.service';
import { UserCreateManyProvider } from './providers/user-create-many.provider';
import { UserCreateProvider } from './providers/user-create.provider';
import { JwtModule } from '@nestjs/jwt';
import { FindOneByGoogleIdProvider } from './providers/find-one-by-google-id.provider';
import { CreateGoogleUserProvider } from './providers/create-google-user.provider';
import jwtConfig from '../auth/config/jwt.config';

@Module({
  controllers: [UsersController],
  providers: [
    UsersService,
    PasswordService,
    UserCreateManyProvider,
    UserCreateProvider,
    FindOneByGoogleIdProvider,
    CreateGoogleUserProvider,
  ],
  exports: [UsersService, PasswordService],
  imports: [
    TypeOrmModule.forFeature([User]),
    ConfigModule.forFeature(profileConfig),
    ConfigModule.forFeature(jwtConfig),
    JwtModule.registerAsync(jwtConfig.asProvider()),
  ],
})
export class UsersModule {}
