export const cloudinaryConfig = {
  cloudName: (process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "").trim(),
  uploadPreset: (process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? "").trim(),
};

/**
 * Builds a delivery URL for a Cloudinary public ID using the configured cloud name.
 */
export function getCloudinaryUrl(
  publicId: string,
  transforms = "f_auto,q_auto"
): string {
  if (!cloudinaryConfig.cloudName) return "";
  return `https://res.cloudinary.com/${cloudinaryConfig.cloudName}/image/upload/${transforms}/${publicId}`;
}
