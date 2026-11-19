const {
  DeleteObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { getStorageConfig } = require("../config/env");

/**
 * StorageAdapter interface specification:
 * - upload(key, buffer, mimeType): Promise<{ key, byteSize, mimeType }>
 * - fetch(key): Promise<{ buffer, mimeType, contentLength }>
 * - delete(key): Promise<void>
 * - getSignedUrl(key, expiresIn): Promise<string>
 * - listObjects(prefix): Promise<Array<{ key, size, lastModified }>>
 */
class S3StorageAdapter {
  constructor(config = null) {
    this._customConfig = config;
    this._client = null;
  }

  _getConfig() {
    return this._customConfig || getStorageConfig();
  }

  _getClient() {
    if (!this._client) {
      const { endpoint, accessKeyId, secretAccessKey, region } = this._getConfig();
      this._client = new S3Client({
        endpoint,
        region,
        forcePathStyle: true,
        credentials: { accessKeyId, secretAccessKey },
      });
    }
    return this._client;
  }

  /**
   * Uploads an object payload to the storage bucket.
   */
  async upload(key, buffer, mimeType) {
    if (!key) throw new Error("Object key is required for upload.");
    if (!Buffer.isBuffer(buffer)) throw new Error("Object payload must be a binary Buffer.");
    const { bucket } = this._getConfig();

    await this._getClient().send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: buffer,
        ContentLength: buffer.length,
        ContentType: mimeType || "application/octet-stream",
        CacheControl: "private, max-age=31536000, immutable",
      }),
    );

    return {
      key,
      byteSize: buffer.length,
      mimeType,
    };
  }

  /**
   * Fetches an object buffer and metadata by key.
   */
  async fetch(key) {
    if (!key) throw new Error("Object key is required for fetch.");
    const { bucket } = this._getConfig();

    const response = await this._getClient().send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: key,
      }),
    );

    const buffer = response.Body?.transformToByteArray
      ? Buffer.from(await response.Body.transformToByteArray())
      : await (async () => {
          const chunks = [];
          for await (const chunk of response.Body) {
            chunks.push(Buffer.from(chunk));
          }
          return Buffer.concat(chunks);
        })();

    return {
      buffer,
      mimeType: response.ContentType || "application/octet-stream",
      contentLength: Number(response.ContentLength || buffer.length),
      lastModified: response.LastModified,
    };
  }

  /**
   * Deletes an object by key.
   */
  async delete(key) {
    if (!key) return;
    const { bucket } = this._getConfig();
    await this._getClient().send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: key,
      }),
    );
  }

  /**
   * Returns the direct public URL for an object (valid when bucket policy allows public read).
   */
  getPublicUrl(key) {
    if (!key) throw new Error("Object key is required.");
    const { endpoint, bucket } = this._getConfig();
    const cleanEndpoint = endpoint.replace(/\/+$/, "");
    return `${cleanEndpoint}/${bucket}/${key}`;
  }

  /**
   * Generates a short-lived presigned URL for downloading or viewing an object.
   */
  async getSignedUrl(key, expiresIn = 3600) {
    if (!key) throw new Error("Object key is required for signed URL generation.");
    const { bucket } = this._getConfig();
    return getSignedUrl(
      this._getClient(),
      new GetObjectCommand({ Bucket: bucket, Key: key }),
      { expiresIn },
    );
  }

  /**
   * Lists objects with an optional prefix.
   */
  async listObjects(prefix = "") {
    const { bucket } = this._getConfig();
    const result = await this._getClient().send(
      new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: prefix || undefined,
      }),
    );
    return (result.Contents || []).map((item) => ({
      key: item.Key,
      size: item.Size,
      lastModified: item.LastModified,
    }));
  }
}

// Singleton default adapter instance
const defaultStorageAdapter = new S3StorageAdapter();

module.exports = {
  S3StorageAdapter,
  defaultStorageAdapter,
};
