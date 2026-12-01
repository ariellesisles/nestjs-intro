import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { OAuth2Client } from 'google-auth-library';
import jwtConfig from '../../config/jwt.config';
import type { ConfigType } from '@nestjs/config';
import { GoogleTokenDto } from '../../providers/dtos/google-token.dto';

@Injectable()
export class GoogleAuthenticationService implements OnModuleInit {
  private oauthClient: OAuth2Client;

  constructor(
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: ConfigType<typeof jwtConfig>,
  ) {}

  onModuleInit() {
    const clientId = this.jwtConfiguration.googleClientId;
    const clientSecret = this.jwtConfiguration.googleClientSecret;
    this.oauthClient = new OAuth2Client(clientId, clientSecret);
  }

  public async authenticate(googleTokenDto: GoogleTokenDto) {
    //verify google token sent by user
    //extract payload
    // find user in the database using the GoogleId
    // If googleId exists generate token
    // if not exists create new user and then generate tokens
    // throw UnAuthorized exception
  }
}
