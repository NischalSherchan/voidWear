import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

// 👇 Note the './' instead of '../' because app.module.ts is in the src root
import { CollectionModule } from './collection/collection.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { CloudinaryService } from './cloudinary/cloudinary.service.js';
import { CloudinaryModule } from './cloudinary/cloudinary.module.js';
import { AboutSectionModule } from './about-section/about-section.module.js';

@Module({
  imports: [
    PrismaModule, 
    CollectionModule, CloudinaryModule, AboutSectionModule
  ],
  controllers: [AppController],
  providers: [AppService, CloudinaryService],
})
export class AppModule {}