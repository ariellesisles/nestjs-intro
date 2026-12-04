import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Inject, Injectable } from '@nestjs/common';
import { type ConfigType } from '@nestjs/config';
import s3Config from './config/s3.config';

@Injectable()
export class S3Service {
  private readonly client: S3Client;
  private readonly bucket: string;
  constructor(
    @Inject(s3Config.KEY)
    private readonly config: ConfigType<typeof s3Config>,
  ) {
    console.log('S3Service constructor config:', {
      s3Endpoint: this.config?.s3Endpoint,
      s3Bucket: this.config?.s3Bucket,
      awsRegion: this.config?.awsRegion,
    });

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

  async uploadObject(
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

  async getObjectStream(key: string) {
    const response = await this.client.send(
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }),
    );

    return response.Body;
  }
}
