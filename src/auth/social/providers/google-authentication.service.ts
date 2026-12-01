import {
  Inject,
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { OAuth2Client } from 'google-auth-library';
import jwtConfig from '../../config/jwt.config';
import type { ConfigType } from '@nestjs/config';
import { GoogleTokenDto } from '../../providers/dtos/google-token.dto';
import { UsersService } from '../../../users/providers/users.service';
import { GenerateTokensProvider } from '../../providers/generate-tokens.provider';

@Injectable()
export class GoogleAuthenticationService implements OnModuleInit {
  private oauthClient: OAuth2Client;

  constructor(
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: ConfigType<typeof jwtConfig>,
    /**
     * Inject userService
     *
     */
    private readonly usersService: UsersService,
    /**
     * inject generateTokenProvider
     *
     */
    private readonly generateTokenProvider: GenerateTokensProvider,
  ) {}

  onModuleInit() {
    const clientId = this.jwtConfiguration.googleClientId;
    const clientSecret = this.jwtConfiguration.googleClientSecret;
    this.oauthClient = new OAuth2Client(clientId, clientSecret);
  }

  public async authenticate(googleTokenDto: GoogleTokenDto) {
    //verify google token sent by user
    const loginTicket = await this.oauthClient.verifyIdToken({
      idToken: googleTokenDto.token,
      audience: this.jwtConfiguration.googleClientId,
    });

    console.log('loginTicket:', loginTicket);

    //extract payload
    const payload = loginTicket.getPayload();
    if (!payload) {
      throw new UnauthorizedException('Invalid Google token payload');
    }

    const {
      email,
      sub: googleId,
      given_name: firstName,
      family_name: lastName,
    } = payload;

    // find user in the database using the GoogleId
    const user = await this.usersService.findOneByGoogleId(googleId);

    if (user) {
      // If googleId exists generate token
      return this.generateTokenProvider.generateTokens(user);
    }
    // if not exists create new user and then generate tokens

    // throw UnAuthorized exception
  }
}
