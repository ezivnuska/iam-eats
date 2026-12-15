'use server';

import { connectToDatabase } from '@/app/lib/mongoose';
import { ImageModel } from '@iam/db';
import { v4 as uuidv4 } from 'uuid';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import type { ImageVariant } from '@iam/shared-types';
import sharp from 'sharp';
import { getS3UrlFromKey } from '@/app/lib/utils/images';
import { requireAuthWithUsername } from '@/app/lib/utils/auth';

const s3 = new S3Client({
    region: process.env.AWS_REGION!,
    credentials: {
        accessKeyId:     process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
});

const VARIANTS: { name: string; width: number | null }[] = [
    { name: 'original', width: null },
    { name: 'medium',   width: 800 },
    { name: 'small',    width: 300 },
];

export async function uploadFile(file: File): Promise<{ id: string; variants: ImageVariant[] }> {
    const user = await requireAuthWithUsername();
    const { id, username } = user;

    await connectToDatabase();

    const allowedMime = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedMime.includes(file.type)) throw new Error('Invalid file type.');

    const ext = file.name.split('.').pop()?.toLowerCase();
    const allowedExt = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    if (!ext || !allowedExt.includes(ext)) throw new Error('Invalid file extension.');

    if (file.size > 10 * 1024 * 1024) throw new Error('File exceeds 10MB limit.');

    const baseFilename = uuidv4();
    const buffer = Buffer.from(await file.arrayBuffer());

    const meta = await sharp(buffer).metadata();
    if (!meta.format || !['jpeg', 'png', 'gif', 'webp'].includes(meta.format)) {
        throw new Error('Invalid image format.');
    }

    const variants: ImageVariant[] = [];

    for (const { name, width } of VARIANTS) {
        const sharpImg = width
            ? sharp(buffer).rotate().resize({ width, withoutEnlargement: true })
            : sharp(buffer).rotate();

        const outputBuffer = await sharpImg.toBuffer();
        const { width: w = 0, height: h = 0 } = await sharpImg.metadata();

        const filename = `${baseFilename}_${name}.${ext}`;
        const key      = `users/${username}/${filename}`;

        await s3.send(new PutObjectCommand({
            Bucket:      process.env.AWS_BUCKET_NAME!,
            Key:         key,
            Body:        outputBuffer,
            ContentType: file.type,
        }));

        variants.push({ size: name, filename, width: w, height: h, url: getS3UrlFromKey(key) });
    }

    if (variants.length === 0) throw new Error('No variants generated.');

    const doc = await ImageModel.create({
        userId: id,
        username,
        alt: file.name,
        variants,
        likes: [],
    });

    return { id: doc._id.toString(), variants };
}
