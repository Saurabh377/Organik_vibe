// ============================================
// AWS S3 File Storage Configuration
// ============================================

const AWS = require('aws-sdk');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

// Configure AWS S3
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'ap-south-1',
});

// ============================================
// Upload File to S3
// ============================================
const uploadToS3 = async (fileBuffer, mimetype, folder = 'products') => {
  try {
    const fileExtension = path.extname(mimetype.split('/')[1] || 'jpg');
    const fileName = `${folder}/${uuidv4()}${fileExtension}`;

    const params = {
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: fileName,
      Body: fileBuffer,
      ContentType: mimetype,
      ACL: 'public-read',
      CacheControl: 'max-age=31536000', // Cache for 1 year
      Metadata: {
        uploadedAt: new Date().toISOString(),
      },
    };

    const result = await s3.upload(params).promise();
    
    // Return both S3 URL and CDN URL (if CloudFront configured)
    const cdnUrl = process.env.AWS_CLOUDFRONT_URL
      ? `${process.env.AWS_CLOUDFRONT_URL}/${fileName}`
      : result.Location;

    return {
      location: result.Location,
      key: result.Key,
      cdnUrl,
      fileUrl: cdnUrl, // Use CDN if available, else S3 direct
    };
  } catch (error) {
    console.error('S3 Upload Error:', error);
    throw new Error(`Failed to upload file to S3: ${error.message}`);
  }
};

// ============================================
// Generate Pre-Signed Upload URL
// ============================================
// Allows frontend to upload directly to S3 without exposing credentials
const generatePresignedUploadUrl = async (fileName, fileType, folder = 'products') => {
  try {
    const key = `${folder}/${uuidv4()}_${fileName}`;

    const params = {
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: key,
      ContentType: fileType,
      Expires: 3600, // URL valid for 1 hour
      ACL: 'public-read',
    };

    const presignedUrl = await s3.getSignedUrlPromise('putObject', params);

    return {
      uploadUrl: presignedUrl,
      fileKey: key,
      fileUrl: process.env.AWS_CLOUDFRONT_URL
        ? `${process.env.AWS_CLOUDFRONT_URL}/${key}`
        : `https://${process.env.AWS_S3_BUCKET_NAME}.s3.amazonaws.com/${key}`,
    };
  } catch (error) {
    console.error('Presigned URL Generation Error:', error);
    throw new Error(`Failed to generate presigned URL: ${error.message}`);
  }
};

// ============================================
// Delete File from S3
// ============================================
const deleteFromS3 = async (fileKey) => {
  try {
    const params = {
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: fileKey,
    };

    await s3.deleteObject(params).promise();
    return { success: true, deletedKey: fileKey };
  } catch (error) {
    console.error('S3 Delete Error:', error);
    throw new Error(`Failed to delete file from S3: ${error.message}`);
  }
};

// ============================================
// Generate Pre-Signed Download URL
// ============================================
const generatePresignedDownloadUrl = async (fileKey, expiresIn = 3600) => {
  try {
    const params = {
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: fileKey,
      Expires: expiresIn,
    };

    const presignedUrl = await s3.getSignedUrlPromise('getObject', params);
    return presignedUrl;
  } catch (error) {
    console.error('Presigned Download URL Error:', error);
    throw new Error(`Failed to generate download URL: ${error.message}`);
  }
};

// ============================================
// Get File Metadata
// ============================================
const getFileMetadata = async (fileKey) => {
  try {
    const params = {
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: fileKey,
    };

    const metadata = await s3.headObject(params).promise();
    return {
      size: metadata.ContentLength,
      type: metadata.ContentType,
      lastModified: metadata.LastModified,
      etag: metadata.ETag,
    };
  } catch (error) {
    console.error('S3 Metadata Error:', error);
    throw new Error(`Failed to get file metadata: ${error.message}`);
  }
};

// ============================================
// Batch Delete Files
// ============================================
const batchDeleteFromS3 = async (fileKeys) => {
  try {
    const deleteParams = {
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Delete: {
        Objects: fileKeys.map((key) => ({ Key: key })),
      },
    };

    const result = await s3.deleteObjects(deleteParams).promise();
    return {
      deleted: result.Deleted,
      errors: result.Errors,
    };
  } catch (error) {
    console.error('Batch Delete Error:', error);
    throw new Error(`Failed to batch delete files: ${error.message}`);
  }
};

module.exports = {
  s3,
  uploadToS3,
  generatePresignedUploadUrl,
  deleteFromS3,
  generatePresignedDownloadUrl,
  getFileMetadata,
  batchDeleteFromS3,
};
