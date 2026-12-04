import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { type ConfigType } from '@nestjs/config';
import s3Config from './config/s3.config';
import { InjectRepository } from '@nestjs/typeorm';
import { UploadFile } from './upload-file.entity';
import { Repository } from 'typeorm';
import { CommonUtil } from '../common/utils/common-util';

@Injectable()
export class S3Service {
  private readonly logger = new Logger(S3Service.name);

  private readonly client: S3Client;
  private readonly bucket: string;

  constructor(
    @Inject(s3Config.KEY)
    private readonly config: ConfigType<typeof s3Config>,
    @InjectRepository(UploadFile)
    private readonly fileRepository: Repository<UploadFile>,
  ) {
    this.logger.log(`s3Endpoint: ${this.config?.s3Endpoint}`);
    this.logger.log(`s3Bucket: ${this.config?.s3Bucket}`);
    this.logger.log(`awsRegion: ${this.config?.awsRegion}`);

    const endpoint = this.config.s3Endpoint;
    this.bucket = this.config.s3Bucket || 'local-nest-bucket';
    this.client = new S3Client({
      region: this.config.awsRegion || 'us-east-1',
      forcePathStyle: Boolean(endpoint),
      ...(endpoint
        ? {
            endpoint,
            credentials: {
              accessKeyId: this.config.awsAccessKeyId || 'test',
              secretAccessKey: this.config.awsSecretAccessKey || 'test',
            },
          }
        : {}),
    });
  }

  public async uploadAndSave(file: Express.Multer.File): Promise<UploadFile> {
    const key = `uploads/${Date.now()}-${file.originalname}`;

    // Upload to S3
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );

    //Save to DB
    const record = this.fileRepository.create({
      originalName: file.originalname,
      key,
      url: this.buildPublicUrl(key),
      mimeType: file.mimetype,
      size: file.size,
    });

    try {
      return await this.fileRepository.save(record);
    } catch (err) {
      // Roll back S3 object if DB insert fails so no orphaned files remain
      await this.client.send(
        new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
      );

      throw err;
    }
  }

  async getFileById(id: string): Promise<UploadFile> {
    const file = await this.fileRepository.findOneBy({ id });
    if (!file) {
      throw new NotFoundException(`File with ID "${id}" not found`);
    }
    return file;
  }

  public async uploadObject(
    key: string,
    body: Buffer | Uint8Array | string,
    contentType: string,
  ) {
    console.log('Resolved endpoint:', await this.client.config.endpoint?.());
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
      }),
    );

    return { bucket: this.bucket, key };
  }

  public async getObjectStream(key: string) {
    const response = await this.client.send(
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }),
    );

    return response.Body;
  }

  private buildPublicUrl(key: string): string {
    const cleanKey = key.replace(/^\/+/, '');
    const cloudFront = CommonUtil.stripTrailingSlashes(
      this.config.cloudFrontUrl || '',
    );
    const endpoint = CommonUtil.stripTrailingSlashes(
      this.config.s3Endpoint || '',
    );
    const region = this.config.awsRegion || 'us-east-1';

    if (cloudFront) {
      return `${cloudFront}/${cleanKey}`;
    }

    if (endpoint) {
      // Path-style URL for local emulators like Floci: http://localhost:4566/local-nest-bucket/uploads/...
      return `${endpoint}/${this.bucket}/${cleanKey}`;
    }

    // Standard AWS S3 virtual-hosted URL
    return `https://${this.bucket}.s3.${region}.amazonaws.com/${cleanKey}`;
  }
}
