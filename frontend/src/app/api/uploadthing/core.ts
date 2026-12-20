import { createUploadthing, type FileRouter } from 'uploadthing/next';
import { verifyToken } from '@/lib/auth';

const f = createUploadthing();

export const ourFileRouter = {
  imageUploader: f({ image: { maxFileSize: '4MB', maxFileCount: 1 } })
    .middleware(async ({ req }) => {
      const authHeader = req.headers.get('authorization');
      if (!authHeader?.startsWith('Bearer ')) throw new Error('Nicht authentifiziert');
      const payload = await verifyToken(authHeader.slice(7));
      if (!payload?.userId) throw new Error('Ungültiger Token');
      return { userId: payload.userId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log('Upload complete for userId:', metadata.userId);
      console.log('file url:', file.url);
      return { uploadedBy: Number(metadata.userId), url: file.url };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
