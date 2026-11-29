import {
  BadGatewayException,
  BadRequestException,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';

import { type UploadApiResponse, v2 } from 'cloudinary';
import {
  ALLOWED_IMAGE_EXTENSIONS,
  CLOUDINARYEr,
  MAX_IMAGE_SIZE,
  UploadedImage,
} from '@voidwear/shared';
import { fileTypeFromBuffer } from 'file-type';

@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);
  constructor(@Inject(CLOUDINARYEr) private readonly cloudinary: typeof v2) {}
  // upload image
  async uploadImage(
    file: Express.Multer.File,
    folder: string,
  ): Promise<UploadedImage> {
    if (!folder?.trim())
      throw new BadRequestException('Folder name not provided.');
    if (!file?.buffer?.length)
      throw new BadRequestException('No file provided.');
    if (file.size > MAX_IMAGE_SIZE) {
      throw new BadRequestException('Image must be 5MB or smaller');
    }

    // check the file's real content, not its name or declared type
    const detected = await fileTypeFromBuffer(file.buffer);
    if (!detected || !ALLOWED_IMAGE_EXTENSIONS.includes(`.${detected.ext}`)) {
      throw new BadRequestException(
        'Only JPEG, PNG, AVIF and WEBP images are allowed',
      );
    }

    try {
      const result = await new Promise<UploadApiResponse>((resolve, reject) => {
        const stream = this.cloudinary.uploader.upload_stream(
          {
            folder: folder.trim(),
            resource_type: 'image',
            allowed_formats: ALLOWED_IMAGE_EXTENSIONS.map((e) => e.slice(1)),
          },
          (error, res) => {
            if (error) return reject(error);
            if (!res)
              return reject(new Error('Cloudinary returned an empty response'));
            resolve(res);
          },
        );

        stream.on('error', reject);
        stream.end(file.buffer);
      });
      return { url: result.secure_url, publicId: result.public_id };
    } catch (err) {
      this.logger.error('Cloudinary upload failed', err as Error);
      throw new BadGatewayException('Image upload failed. Please try again.');
    }
  }
  //   upload multiple images
  async uploadMultiImages(files: Express.Multer.File[], folder: string) {
    return Promise.all(files.map((f) => this.uploadImage(f, folder)));
  }

  //   delete image
  async deleteImage(publicId: string): Promise<void> {
    if (!publicId?.trim()) {
      throw new BadRequestException('Public id not provided.');
    }

    try {
      const { result } = await this.cloudinary.uploader.destroy(publicId, {
        invalidate: true,
      });

      // 'not found' is fine for a delete: the goal (image gone) is already met
      if (result !== 'ok' && result !== 'not found') {
        throw new Error(`Unexpected Cloudinary destroy result: ${result}`);
      }
    } catch (err) {
      this.logger.error(`Failed to delete image ${publicId}`, err as Error);
      throw new BadGatewayException('Failed to delete image.');
    }
  }

  
async updateImage(
  oldPublicId: string | null | undefined,
  folder: string,
  newFile: Express.Multer.File,
): Promise<UploadedImage> {
  // 1. upload the new image (validation happens inside uploadImage)
  const uploaded = await this.uploadImage(newFile, folder);

  // 2. nothing to remove, so we're done
  if (!oldPublicId?.trim()) return uploaded;

  // 3. remove the old image; on failure, roll back the new one
  try {
    await this.deleteImage(oldPublicId);
  } catch (err) {
    await this.deleteImage(uploaded.publicId).catch(() =>
      this.logger.error(
        `Rollback failed, orphaned image: ${uploaded.publicId}`,
      ),
    );
    throw err; // the caller sees "Failed to delete image."
  }

  return uploaded;
}
}
