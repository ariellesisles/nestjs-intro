import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseInterceptors,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { GetUserParamsDto } from './dto/get-user-params.dto';
import { GetUsersQueryDto } from './dto/get-users-query.dto';
import { PatchUserDto } from './dto/patch-user.dto';
import { UsersService } from './providers/users.service';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateUsersDto } from './dto/create-users.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { Auth } from '../auth/decorators/auth.decorator';
import { AuthType } from '../auth/enums/auth-type.enum';
import { type AuthenticatedRequest } from './interfaces/authenticated-request.interface';

/**
 * Users Controller
 */
@ApiTags('Users')
@Controller('users')
export class UsersController {
  /**
   * Creates an instance of UsersController.
   * @param {UsersService} usersService - Service handling user data operations.
   */
  constructor(private readonly usersService: UsersService) {}

  /**
   * Retrieves paginated or filtered list of users based on query parameters
   * @param {GetUsersQueryDto} getUsersQueryDto - Query filters, pagination for fetch users
   * @returns {Promise<User[]> | User[]} An array of user objects matching the criteria.
   * @throws {BadRequestException} When query parameters fail validation.
   */
  @Get()
  @ApiOperation({ summary: 'Get all users' })
  @ApiResponse({
    status: 200,
    description: 'Users fetched successfully',
  })
  public getUsers(@Query() getUsersQueryDto: GetUsersQueryDto) {
    console.log(getUsersQueryDto);
    return this.usersService.findAll(getUsersQueryDto);
  }

  @Get('me')
  @Auth(AuthType.Bearer)
  @ApiOperation({ summary: 'Get authenticated user profile' })
  @ApiResponse({
    status: 200,
    description: 'Authenticated user fetched successfully',
    type: UserResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  public async getMe(
    @Req() req: AuthenticatedRequest,
  ): Promise<UserResponseDto> {
    const userId = Number(req.user.sub);
    return this.usersService.findOneById(userId);
  }

  /**
   * Retrieves a single user profile by their unique identifier.
   *
   * @async
   * @param {GetUserParamsDto} getUserParamsDto - Path parameters containing the target user's ID.
   * @returns {Promise<User> | User} The matching user object.
   * @throws {NotFoundException} When the user with the specified ID does not exist.
   */
  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiResponse({
    status: 200,
    description: 'User found successfully',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  public getUser(@Param() getUserParamsDto: GetUserParamsDto) {
    console.log(getUserParamsDto);
    return this.usersService.findOneById(getUserParamsDto.id);
  }

  /**
   * Creates a new user record in the system using the provided payload.
   *
   * @async
   * @param {CreateUserDto} createUserDto - Data transfer object containing the new user's details.
   * @returns {string | User} A success message or the newly created user object.
   * @throws {BadRequestException} When required body fields are missing or invalid.
   */
  @Post()
  @Auth(AuthType.None)
  @ApiOperation({
    summary: 'Create a new user',
    description: 'Validate and create user',
  })
  @ApiResponse({
    status: 201,
    description: 'Created',
    type: UserResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad Request / Validation failed' })
  @ApiResponse({ status: 409, description: 'Email already in use' })
  @ApiResponse({ status: 500, description: 'Unexpected error' })
  @UseInterceptors(ClassSerializerInterceptor)
  public createUser(
    @Body() createUserDto: CreateUserDto,
  ): Promise<UserResponseDto> {
    return this.usersService.create(createUserDto);
  }

  /**
   * Create Multiple users endpoint
   * @param dto An array of CreateUserDto
   * @returns An Array of User Entity
   */

  @Post('create-many')
  @ApiOperation({
    summary: 'Create multiple user',
    description: `Validates and creates multiple user accounts atomically. 
      Returns the created users with status 201 Created; 
      rolls back all inserts if any item fails validation 
      or violates a unique constraint.`,
  })
  @ApiResponse({ status: 201, description: 'Created', type: [UserResponseDto] })
  @ApiResponse({ status: 400, description: 'Bad Request / Validation failed' })
  @ApiResponse({ status: 409, description: 'Conflict' })
  @ApiResponse({ status: 500, description: 'Unexpected error' })
  public createMany(@Body() dto: CreateUsersDto): Promise<UserResponseDto[]> {
    return this.usersService.createMany(dto);
  }

  /**
   * Partially updates an existing user record with the provided payload fields.
   *
   * @async
   * @param {PatchUserDto} patchUserDto - Data transfer object containing fields to update.
   * @returns {string | User} A success message or the updated user object.
   * @throws {BadRequestException} When validation fails.
   * @throws {NotFoundException} When the target user cannot be found.
   */
  @Patch()
  @ApiOperation({
    summary: 'Patch user details',
    description:
      'Partially updates an existing user record with the provided payload fields.',
  })
  @ApiResponse({
    status: 200,
    description: 'User successfully updated',
    type: PatchUserDto,
  })
  @ApiResponse({ status: 400, description: 'Bad Request / Validation failed' })
  @ApiResponse({ status: 404, description: 'User not found' })
  public patchUser(@Body() patchUserDto: PatchUserDto) {
    console.log(patchUserDto);
    return 'Called patch user endpoint';
  }
}
