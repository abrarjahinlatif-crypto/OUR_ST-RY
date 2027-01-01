// Server only. Any S3-compatible store: Backblaze B2 (default) or Cloudflare R2.
import { S3Client, PutObjectCommand, GetObjectCommand, HeadObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

let client;
const s3 = () => {
  const { S3_ENDPOINT, S3_REGION, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, S3_BUCKET } = process.env;
  if (!S3_ENDPOINT || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY || !S3_BUCKET) throw new Error('File storage keys are missing.');
  client ||= new S3Client({
    endpoint: S3_ENDPOINT, region: S3_REGION || 'auto', forcePathStyle: true,
    credentials: { accessKeyId: S3_ACCESS_KEY_ID, secretAccessKey: S3_SECRET_ACCESS_KEY },
    requestChecksumCalculation: 'WHEN_REQUIRED', responseChecksumValidation: 'WHEN_REQUIRED',
  });
  return client;
};
const at = (Key) => ({ Bucket: process.env.S3_BUCKET, Key });

export const storage = {
  putUrl: (key, type, size) => getSignedUrl(s3(), new PutObjectCommand({ ...at(key), ContentType: type, ContentLength: size }), { expiresIn: 3600, signableHeaders: new Set(['content-length', 'content-type']) }),
  getUrl: (key) => getSignedUrl(s3(), new GetObjectCommand(at(key)), { expiresIn: 6 * 3600 }),
  size: async (key) => (await s3().send(new HeadObjectCommand(at(key)))).ContentLength,
  remove: (key) => s3().send(new DeleteObjectCommand(at(key))),
};
