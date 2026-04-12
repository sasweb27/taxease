import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { config } from '../../config';
import { logger } from '../../shared/logger';
import { documents, auditEvents } from '../../database/schema';
import { db } from '../../database'; // Assuming DB instance is exported
import { randomUUID } from 'crypto';
import { eq } from 'drizzle-orm';

// Initialize S3 Client (Mock or Real based on config)
const s3Client = new S3Client({
    region: process.env.AWS_REGION || 'us-east-1',
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'mock',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'mock',
    },
    endpoint: process.env.S3_ENDPOINT, // Optional for MinIO/Supabase Storage
    forcePathStyle: true,
});

const BUCKET_NAME = process.env.S3_BUCKET_NAME || 'taxease-vault';

export class VaultService {
    /**
     * Initialize a secure upload.
     * Returns a pre-signed URL for the client to upload directly to object storage.
     */
    async initUpload(userId: string, filename: string, mimeType: string, sizeBytes: number) {
        const fileId = randomUUID();
        const storageKey = `users/${userId}/${fileId}/${filename}`;

        // Generate Pre-signed URL
        const command = new PutObjectCommand({
            Bucket: BUCKET_NAME,
            Key: storageKey,
            ContentType: mimeType,
            Metadata: {
                userId,
                originalName: filename,
            },
            // Server-side encryption if using AWS/S3
            ServerSideEncryption: 'AES256',
        });

        const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });

        // Pending Document Record
        // In a real transactional flow, we might mark this as 'pending_upload'
        // but for this scaffold we'll assume the client calls 'confirmUpload' later.

        logger.info({ userId, fileId }, 'Upload initialized');

        return { fileId, uploadUrl, storageKey };
    }

    /**
     * Finalize the upload record in the database after successful transfer.
     */
    async confirmUpload(userId: string, fileId: string, metadata: {
        filename: string,
        mimeType: string,
        sizeBytes: number,
        storagePath: string,
        checksumSha256: string
    }) {
        // 1. Create Document Record
        const [doc] = await db.insert(documents).values({
            id: fileId,
            userId,
            filename: metadata.filename,
            mimeType: metadata.mimeType,
            sizeBytes: metadata.sizeBytes,
            storagePath: metadata.storagePath,
            checksumSha256: metadata.checksumSha256,
            status: 'scanned', // Assume clean for now, or 'pending_scan'
            isEncrypted: true,
        }).returning();

        // 2. Audit Log
        await db.insert(auditEvents).values({
            userId,
            action: 'upload_document',
            resourceId: fileId,
            details: { filename: metadata.filename, size: metadata.sizeBytes },
            ipAddress: '0.0.0.0', // Context required for real IP
        });

        return doc;
    }

    /**
     * Generate a secure read URL (short-lived).
     */
    async getDownloadUrl(userId: string, fileId: string) {
        const [doc] = await db.select().from(documents).where(eq(documents.id, fileId));

        if (!doc) throw new Error('Document not found');
        if (doc.userId !== userId) throw new Error('Unauthorized access to document');

        const command = new GetObjectCommand({
            Bucket: BUCKET_NAME,
            Key: doc.storagePath,
        });

        const url = await getSignedUrl(s3Client, command, { expiresIn: 900 }); // 15 mins

        // Audit Access
        await db.insert(auditEvents).values({
            userId,
            action: 'access_document',
            resourceId: fileId,
            details: { access_type: 'read_signed_url' },
        });

        return url;
    }
}
