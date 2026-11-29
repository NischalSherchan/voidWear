export const PRODUCT_STATUS = {
  DRAFT: "draft",
  ACTIVE: "active",
  ARCHIVED: "archived",
} as const;

export type ProductStatus =
  (typeof PRODUCT_STATUS)[keyof typeof PRODUCT_STATUS];

export const API_ROUTES = {
  PRODUCTS: "/products",
} as const;

// cloudinary
export const CLOUDINARYEr = 'CLOUDINARY';

// image

// export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp','image/avif'];
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

export const MAX_IMAGES_PER_REQUEST = 10;
export const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.avif', '.webp'];