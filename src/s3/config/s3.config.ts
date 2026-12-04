import { registerAs } from '@nestjs/config';

export default registerAs('s3', () => {
  return {
    awsRegion: process.env.AWS_REGION,
    awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID,
    awsSecretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    s3Endpoint: process.env.S3_ENDPOINT,
    s3Bucket: process.env.S3_BUCKET,
    cloudFrontUrl: process.env.CLOUDFRONT_URL
  };
});
