-- CreateTable
CREATE TABLE "HomeAboutSection" (
    "id" TEXT NOT NULL DEFAULT 'singleton',
    "eyebrow" TEXT NOT NULL,
    "heading" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "imgUrl" TEXT NOT NULL,
    "imgAlt" TEXT NOT NULL DEFAULT '',
    "buttonText" TEXT NOT NULL DEFAULT 'Read Our Story',
    "publicId" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HomeAboutSection_pkey" PRIMARY KEY ("id")
);
