import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
  _Object,
} from "@aws-sdk/client-s3";
import { getSignedUrl as awsGetSignedUrl } from "@aws-sdk/s3-request-presigner";

const bucketName = process.env.AWS_S3_BUCKET_NAME;
const region = process.env.AWS_REGION;

if (!bucketName || !region) {
  // Fail fast in dev/build if configuration is missing
  console.warn(
    "[s3-store] Missing AWS_S3_BUCKET_NAME or AWS_REGION. S3 operations will fail.",
  );
}

export const s3StoreClient = new S3Client({
  region,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? "",
  },
});

function getBucket() {
  if (!bucketName) {
    throw new Error("AWS_S3_BUCKET_NAME is not configured");
  }
  return bucketName;
}

// Read a JSON file from S3 and parse it
export async function getJSON<T = any>(key: string): Promise<T | null> {
  try {
    const command = new GetObjectCommand({
      Bucket: getBucket(),
      Key: key,
    });
    const response = await s3StoreClient.send(command);

    if (!response.Body) return null;

    // Node.js runtime: Body has transformToString
    const text = await (response.Body as any).transformToString();
    return JSON.parse(text) as T;
  } catch (error: any) {
    if (error?.name === "NoSuchKey" || error?.$metadata?.httpStatusCode === 404) {
      return null;
    }
    throw error;
  }
}

// Write a JSON object to S3 as a .json file
export async function putJSON(key: string, data: object): Promise<void> {
  const body = JSON.stringify(data, null, 2);
  const command = new PutObjectCommand({
    Bucket: getBucket(),
    Key: key,
    Body: body,
    ContentType: "application/json",
  });
  await s3StoreClient.send(command);
}

// Delete a file from S3
export async function deleteObject(key: string): Promise<void> {
  const command = new DeleteObjectCommand({
    Bucket: getBucket(),
    Key: key,
  });
  await s3StoreClient.send(command);
}

// List all files in a folder/prefix
export async function listKeys(prefix: string): Promise<string[]> {
  const keys: string[] = [];
  let continuationToken: string | undefined;

  do {
    const command = new ListObjectsV2Command({
      Bucket: getBucket(),
      Prefix: prefix,
      ContinuationToken: continuationToken,
    });
    const response = await s3StoreClient.send(command);
    const contents = (response.Contents ?? []) as _Object[];

    for (const obj of contents) {
      if (obj.Key) keys.push(obj.Key);
    }

    continuationToken = response.IsTruncated ? response.NextContinuationToken : undefined;
  } while (continuationToken);

  return keys;
}

// Upload a raw file (Buffer) to S3
export async function uploadFile(
  key: string,
  buffer: Buffer,
  contentType: string,
): Promise<string> {
  const command = new PutObjectCommand({
    Bucket: getBucket(),
    Key: key,
    Body: buffer,
    ContentType: contentType,
  });
  await s3StoreClient.send(command);
  return key;
}

// Generate a signed download URL (1 hour expiry)
export async function getSignedUrl(key: string): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: getBucket(),
    Key: key,
  });
  return awsGetSignedUrl(s3StoreClient, command, { expiresIn: 3600 });
}

// Generate a unique sequential ID
export async function generateId(
  prefix: string,
  counterKey: string,
): Promise<string> {
  type Counter = { count: number };

  let counter = await getJSON<Counter>(counterKey);
  if (!counter) {
    counter = { count: 0 };
  }

  counter.count += 1;
  await putJSON(counterKey, counter);

  const padded = String(counter.count).padStart(4, "0");
  return `${prefix}${padded}`;
}

