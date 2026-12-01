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
    try {
      //1. Verify google token sent by user
      const loginTicket = await this.oauthClient.verifyIdToken({
        idToken: googleTokenDto.token,
        audience: this.jwtConfiguration.googleClientId,
      });

      console.log('loginTicket', loginTicket);

      //2. Extract payload
      const payload = loginTicket.getPayload();
      console.log('payload', payload);
      if (!payload) {
        throw new UnauthorizedException('Invalid Google token payload');
      }

      const {
        email,
        sub: googleId,
        given_name: firstName,
        family_name: lastName,
      } = payload;

      if (!email) {
        throw new UnauthorizedException('Google token is missing email');
      }

      //3. Find user in the database using the GoogleId
      const user = await this.usersService.findOneByGoogleId(googleId);
      console.log('user---', user);

      if (user) {
        // 4. If googleId exists generate token
        return this.generateTokenProvider.generateTokens(user);
      }

      //5. If not exists create new user and then generate tokens
      const newUser = await this.usersService.createGoogleUser({
        googleId,
        email,
        firstName: firstName ?? '',
        lastName: lastName ?? '',
      });

      console.log('newUser', newUser);

      if (newUser) {
        return this.generateTokenProvider.generateTokens(newUser);
      }
    } catch (err) {
      // 6. throw UnAuthorized exception
      throw new UnauthorizedException(err, { description: 'test' });
    }
  }
}
