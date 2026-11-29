import {
    BadRequestException,
  Body,
  Controller,
  Get,
  ParseFilePipe,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { AboutSectionService } from './about-section.service.js';
import { ZodValidationPipe } from '../common/pipe/zod-validation.pipe.js';
import {
  type CreateHomeAboutSectionInput,
  createHomeAboutSectionSchema,
  type UpdateHomeAboutSectionInput,
  updateHomeAboutSectionSchema,
} from '@voidwear/shared';
import { FileInterceptor } from '@nestjs/platform-express';
import { imageUploadOptions } from '../utils/uploadImage.js';

@Controller('about-section')
export class AboutSectionController {
  constructor(private readonly aboutService: AboutSectionService) {}

  @Post()
  @UseInterceptors(FileInterceptor('image', imageUploadOptions))
  postAboutSection(
    @Body(new ZodValidationPipe(createHomeAboutSectionSchema))
    about: CreateHomeAboutSectionInput,
    @UploadedFile(new ParseFilePipe()) image: Express.Multer.File,
  ) {
    return this.aboutService.create(about, image);
  }

  @Get()
  getAboutSection() {
    return this.aboutService.getAbout();
  }

  @Patch()
  @UseInterceptors(FileInterceptor('image', imageUploadOptions))
  update(
    @Body(new ZodValidationPipe(updateHomeAboutSectionSchema))
    data: UpdateHomeAboutSectionInput,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    if (Object.keys(data).length === 0 && !image) {
      throw new BadRequestException('Provide at least one field or an image.');
    }
    return this.aboutService.update(data, image);
  }
}
