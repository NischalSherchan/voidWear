import { BadRequestException } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { extname } from 'path';
import {
  ALLOWED_IMAGE_EXTENSIONS,
  MAX_IMAGE_SIZE,
  MAX_IMAGES_PER_REQUEST,
} from '@voidwear/shared';

export const imageUploadOptions: MulterOptions = {
  limits: {
    fileSize: MAX_IMAGE_SIZE,
    files: MAX_IMAGES_PER_REQUEST,
  },
  fileFilter: (_req, file, cb) => {
    const ext = extname(file.originalname).toLowerCase();

    if (!ALLOWED_IMAGE_EXTENSIONS.includes(ext)) {
      return cb(
        new BadRequestException(
          'Only JPEG, PNG, AVIF and WEBP images are allowed',
        ),
        false,
      );
    }
    cb(null, true);
  },
};