// Lets your website upload straight to the bucket. Run once: npm run setup-storage -- https://your-site.vercel.app
import { S3Client, PutBucketCorsCommand } from '@aws-sdk/client-s3';
// On Vercel it runs after each build, but only while the temporary S3_SETUP_ keys are set.
const onBuild = process.argv.includes('--build');
const { S3_ENDPOINT, S3_REGION, S3_BUCKET, SITE_URL, S3_SETUP_KEY_ID, S3_SETUP_SECRET } = process.env;
if (onBuild && !(S3_SETUP_KEY_ID && S3_SETUP_SECRET)) process.exit(0);
if (onBuild && !SITE_URL) { console.log('Upload setup skipped: add SITE_URL first.'); process.exit(0); }
const S3_ACCESS_KEY_ID = onBuild ? S3_SETUP_KEY_ID : process.env.S3_ACCESS_KEY_ID;
const S3_SECRET_ACCESS_KEY = onBuild ? S3_SETUP_SECRET : process.env.S3_SECRET_ACCESS_KEY;
const urls = onBuild ? [SITE_URL] : process.argv.slice(2);
const origins = ['http://localhost:3000', ...urls.map((u) => u.replace(/\/$/, ''))];
const s3 = new S3Client({ endpoint: S3_ENDPOINT, region: S3_REGION || 'auto', forcePathStyle: true, credentials: { accessKeyId: S3_ACCESS_KEY_ID, secretAccessKey: S3_SECRET_ACCESS_KEY } });
await s3.send(new PutBucketCorsCommand({ Bucket: S3_BUCKET, CORSConfiguration: { CORSRules: [{ AllowedOrigins: origins, AllowedMethods: ['GET', 'PUT', 'HEAD'], AllowedHeaders: ['*'], ExposeHeaders: ['ETag'], MaxAgeSeconds: 3600 }] } }));
console.log('Uploads allowed from', origins.join(', '));
