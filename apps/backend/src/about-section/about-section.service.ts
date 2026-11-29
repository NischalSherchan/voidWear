import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import {
  CreateHomeAboutSectionInput,
  UpdateHomeAboutSectionInput,
} from '@voidwear/shared';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';

const ID = 'singleton';
const fileName = 'about-section';
@Injectable()
export class AboutSectionService {
  constructor(
    private readonly cloudinary: CloudinaryService,
    private readonly prisma: PrismaService,
  ) {}

  async create(data: CreateHomeAboutSectionInput, image: Express.Multer.File) {
    const upload = await this.cloudinary.uploadImage(image, fileName);
    try {
      return await this.prisma.homeAboutSection.create({
        data: {
          ...data,
          id: ID,
          imgUrl: upload.url,
          publicId: upload.publicId,
        },
      });
    } catch (error) {
      await this.cloudinary.deleteImage(upload.publicId).catch(() => undefined);
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'About section already exists. Use update instead.',
        );
      }
      throw error;
    }
  }

  async getAbout() {
    const result = await this.prisma.homeAboutSection.findUnique({
      where: { id: ID },
      omit: { publicId: true },
    });
    if (!result) {
      throw new NotFoundException('About section has not been created yet.');
    }
    return result;
  }

  async update(data: UpdateHomeAboutSectionInput, image?: Express.Multer.File) {
    const result = await this.prisma.homeAboutSection.findUnique({
      where: { id: ID },
    });
    if (!result) {
      throw new NotFoundException(
        'About section is empty. create new about section',
      );
    }

    if (!image) {
      return this.prisma.homeAboutSection.update({
        where: { id: ID },
        data,
        omit: { publicId: true },
      });
    }

    const updateImage = await this.cloudinary.uploadImage(image, fileName);

    let updated;

    try {
      updated = await this.prisma.homeAboutSection.update({
        where: { id: ID },
        data: {
          ...data,
          imgUrl: updateImage.url,
          publicId: updateImage.publicId,
        },
        omit: { publicId: true },
      });
    } catch (error) {
      await this.cloudinary
        .deleteImage(updateImage.publicId)
        .catch(() => undefined);
      throw error;
    }

    await this.cloudinary.deleteImage(result.publicId).catch(() => undefined);
    return updated;
  }
}
