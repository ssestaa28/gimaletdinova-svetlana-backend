import {
  BadGatewayException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

type UploadParams = {
  key: string;
  body: Buffer;
  contentType: string;
};

@Injectable()
export class ObjectStorageService {
  private client: S3Client | null = null;

  async uploadPublicObject(params: UploadParams): Promise<string> {
    const config = this.getConfig();
    if (!this.client) {
      this.client = this.createClient(config);
    }

    try {
      await this.client.send(
        new PutObjectCommand({
          Bucket: config.bucket,
          Key: params.key,
          Body: params.body,
          ContentType: params.contentType,
          CacheControl: 'public, max-age=31536000, immutable',
        }),
      );
    } catch (error: unknown) {
      const errorName = error instanceof Error ? error.name : 'ObjectStorageError';
      const errorMessage = error instanceof Error ? error.message : 'Upload failed';
      throw new BadGatewayException(
        `Object storage upload failed (${errorName}): ${errorMessage}`,
      );
    }

    return this.buildPublicUrl(config.publicBaseUrl, params.key);
  }

  private buildPublicUrl(publicBaseUrl: string, key: string): string {
    return `${publicBaseUrl.replace(/\/$/, '')}/${key}`;
  }

  private createClient(config: {
    endpoint: string;
    region: string;
    accessKeyId: string;
    secretAccessKey: string;
  }): S3Client {
    return new S3Client({
      endpoint: config.endpoint,
      region: config.region,
      forcePathStyle: true,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    });
  }

  private getConfig(): {
    bucket: string;
    endpoint: string;
    region: string;
    publicBaseUrl: string;
    accessKeyId: string;
    secretAccessKey: string;
  } {
    const bucket = this.getRequiredEnv('S3_BUCKET');
    const endpoint = this.getRequiredEnv('S3_ENDPOINT');
    const region = process.env.S3_REGION ?? 'ru-central1';
    const accessKeyId = this.getRequiredEnv('S3_ACCESS_KEY_ID');
    const secretAccessKey = this.getRequiredEnv('S3_SECRET_ACCESS_KEY');
    const publicBaseUrl =
      process.env.S3_PUBLIC_BASE_URL ?? `${endpoint.replace(/\/$/, '')}/${bucket}`;

    return {
      bucket,
      endpoint,
      region,
      publicBaseUrl,
      accessKeyId,
      secretAccessKey,
    };
  }

  private getRequiredEnv(name: string): string {
    const rawValue = process.env[name];
    const value = rawValue?.trim();
    if (!value) {
      throw new ServiceUnavailableException(`${name} is not set`);
    }

    return value;
  }
}
