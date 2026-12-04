import { Module } from '@nestjs/common';
import { S3Service } from './s3.service';
import { ConfigModule } from '@nestjs/config';
import { S3Controller } from './s3.controller';
import s3Config from './config/s3.config';
import { UploadFile } from './upload-file.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    ConfigModule.forFeature(s3Config),
    TypeOrmModule.forFeature([UploadFile]),
  ],
  providers: [S3Service],
  exports: [S3Service],
  controllers: [S3Controller],
})
export class S3Module {}
