import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { S3Service } from './s3.service';
import type { Multer } from 'multer';
import { FileInterceptor } from '@nestjs/platform-express';
import { Auth } from '../auth/decorators/auth.decorator';
import { AuthType } from '../auth/enums/auth-type.enum';

@Controller('s3')
export class S3Controller {
  constructor(private readonly s3Service: S3Service) {}

  @Post('upload')
  @Auth(AuthType.None)
  @UseInterceptors(FileInterceptor('file'))
  public uploadFile(@UploadedFile() file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('File is required under form field "file"');
    }
    return this.s3Service.uploadAndSave(file);
  }

  @Post('test-upload')
  @Auth(AuthType.None)
  @UseInterceptors(FileInterceptor('file'))
  public testUploadFile(@UploadedFile() file?: Express.Multer.File) {
    return {
      originalname: file?.originalname,
      size: file?.size,
      mimetype: file?.mimetype,
    };
  }
}
