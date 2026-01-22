/**
 * Compresses an image file using HTML5 Canvas.
 * Resizes the image to a maximum dimension (default 1920px) and compresses it.
 *
 * @param file - The input image File or Blob
 * @param maxWidth - Maximum width of the output image
 * @param maxHeight - Maximum height of the output image
 * @param quality - JPEG quality (0 to 1)
 * @returns A Promise that resolves to a compressed Blob
 */
export const compressImage = async (
    file: File | Blob,
    maxWidth = 1920,
    maxHeight = 1920,
    quality = 0.7
): Promise<Blob> => {
    return new Promise((resolve, reject) => {
        const image = new Image();
        const reader = new FileReader();

        reader.onload = (e) => {
            if (!e.target?.result) {
                reject(new Error('Failed to read file'));
                return;
            }
            image.src = e.target.result as string;
        };

        reader.onerror = (error) => reject(error);

        image.onload = () => {
            let width = image.width;
            let height = image.height;

            // Calculate new dimensions while maintaining aspect ratio
            if (width > height) {
                if (width > maxWidth) {
                    height = Math.round((height * maxWidth) / width);
                    width = maxWidth;
                }
            } else {
                if (height > maxHeight) {
                    width = Math.round((width * maxHeight) / height);
                    height = maxHeight;
                }
            }

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;

            const ctx = canvas.getContext('2d');
            if (!ctx) {
                reject(new Error('Failed to get canvas context'));
                return;
            }

            // Draw image on canvas
            ctx.drawImage(image, 0, 0, width, height);

            // Export compressed image
            canvas.toBlob(
                (blob) => {
                    if (blob) {
                        resolve(blob);
                    } else {
                        reject(new Error('Failed to compress image'));
                    }
                },
                'image/jpeg',
                quality
            );
        };

        image.onerror = (error) => reject(error);

        reader.readAsDataURL(file);
    });
};
