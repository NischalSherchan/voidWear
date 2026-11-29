import { Module } from '@nestjs/common';
import { AboutSectionService } from './about-section.service.js';
import { AboutSectionController } from './about-section.controller.js';
import { CloudinaryModule } from '../cloudinary/cloudinary.module.js';

@Module({
  providers: [AboutSectionService, ],
  controllers: [AboutSectionController],
  imports:[CloudinaryModule]
})
export class AboutSectionModule {}
