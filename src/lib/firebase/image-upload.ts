import { getDownloadURL, ref, uploadBytesResumable, type UploadTask } from "firebase/storage";
import { storage } from "@/lib/firebase/client";

const MAX_INLINE_DATA_URL_LENGTH = 160_000;
const SPARK_MEDIA_SESSION_KEY = "studio-cave-spark-media";

export function formatFileSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function inferImageMimeType(file: File): string {
  if (file.type) return file.type;
  if (/\.(jpe?g)$/i.test(file.name)) return "image/jpeg";
  if (/\.png$/i.test(file.name)) return "image/png";
  if (/\.webp$/i.test(file.name)) return "image/webp";
  if (/\.gif$/i.test(file.name)) return "image/gif";
  if (/\.avif$/i.test(file.name)) return "image/avif";
  return "";
}

async function fileToSparkDataUrl(file: File): Promise<string | null> {
  try {
    const bitmap = await createImageBitmap(file);
    try {
      const presets: [number, number][] = [
        [1200, 0.78],
        [1000, 0.7],
        [840, 0.62],
        [680, 0.52],
      ];
      for (const [maxDimension, quality] of presets) {
        const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const context = canvas.getContext("2d");
        if (!context) return null;
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        const webpUrl = canvas.toDataURL("image/webp", quality);
        if (webpUrl.startsWith("data:image/webp") && webpUrl.length <= MAX_INLINE_DATA_URL_LENGTH) {
          return webpUrl;
        }
        const jpegUrl = canvas.toDataURL("image/jpeg", quality);
        if (jpegUrl.length <= MAX_INLINE_DATA_URL_LENGTH) {
          return jpegUrl;
        }
      }
      return null;
    } finally {
      bitmap.close();
    }
  } catch {
    if (file.size <= 150 * 1024) {
      return await new Promise<string | null>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });
    }
    return null;
  }
}

async function optimizeImageFile(file: File): Promise<File> {
  if (file.type === "image/gif" || file.size < 500 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const maxDimension = 2200;
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) {
      bitmap.close();
      return file;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) {
      bitmap.close();
      return file;
    }
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.82)
    );
    if (!blob || blob.size >= file.size) return file;
    const baseName = file.name.replace(/\.[^.]+$/, "");
    return new File([blob], `${baseName}.webp`, { type: "image/webp", lastModified: Date.now() });
  } catch {
    return file;
  }
}

export type UploadImageCallbacks = {
  onPhase?: (phase: "optimizing" | "uploading", label: string) => void;
  onProgress?: (percent: number) => void;
  onTaskCreated?: (task: UploadTask | null) => void;
};

/**
 * Uploads an image file to Firebase Storage when available, falling back seamlessly
 * to a compact compressed Data URL on Spark-plan projects without Storage enabled.
 */
export async function uploadArticleImage(
  file: File,
  adminUid: string,
  callbacks: UploadImageCallbacks = {}
): Promise<string> {
  const inferredType = inferImageMimeType(file);
  if (!inferredType.startsWith("image/")) {
    throw new Error("Choose an image file such as JPG, PNG, or WebP.");
  }
  if (file.size > 25 * 1024 * 1024) {
    throw new Error("Choose an image smaller than 25 MB so it can be prepared for upload.");
  }

  callbacks.onPhase?.("optimizing", file.name);
  callbacks.onProgress?.(0);

  const convertInline = async (): Promise<string> => {
    callbacks.onPhase?.("optimizing", file.name);
    const dataUrl = await fileToSparkDataUrl(file);
    if (!dataUrl) {
      throw new Error("This image is too large to attach. Try a smaller image or paste an image URL.");
    }
    return dataUrl;
  };

  let storageUnavailable = false;
  try {
    storageUnavailable = sessionStorage.getItem(SPARK_MEDIA_SESSION_KEY) === "1";
  } catch {
    storageUnavailable = false;
  }
  if (storageUnavailable) {
    return await convertInline();
  }

  const optimizedFile = await optimizeImageFile(file);
  if (optimizedFile.size >= 10 * 1024 * 1024) {
    throw new Error("This image is still larger than 10 MB after optimization. Choose a smaller image.");
  }

  const label =
    optimizedFile.name === file.name
      ? `${file.name} · ${formatFileSize(file.size)}`
      : `${file.name} · ${formatFileSize(file.size)} → ${formatFileSize(optimizedFile.size)}`;

  callbacks.onPhase?.("uploading", label);

  const safeName = optimizedFile.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const contentType = optimizedFile.type || inferredType;
  const imageRef = ref(storage, `blog-images/${adminUid}/${Date.now()}-${safeName}`);

  return await new Promise<string>((resolve, reject) => {
    const task = uploadBytesResumable(imageRef, optimizedFile, { contentType });
    callbacks.onTaskCreated?.(task);

    task.on(
      "state_changed",
      (snapshot) => {
        const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        callbacks.onProgress?.(pct);
      },
      (storageError) => {
        callbacks.onTaskCreated?.(null);
        const code = (storageError as { code?: string }).code;
        if (code === "storage/canceled") {
          reject(new Error("Image upload canceled."));
          return;
        }
        const canFallback =
          code === "storage/quota-exceeded" ||
          code === "storage/bucket-not-found" ||
          code === "storage/retry-limit-exceeded" ||
          code === "storage/unauthorized" ||
          code === "storage/unknown";
        if (canFallback) {
          try {
            sessionStorage.setItem(SPARK_MEDIA_SESSION_KEY, "1");
          } catch {
            // ignore storage access issues
          }
          void convertInline().then(resolve).catch(reject);
          return;
        }
        reject(new Error(`Image upload failed${code ? ` (${code})` : ""}.`));
      },
      () => {
        void getDownloadURL(task.snapshot.ref)
          .then((url) => resolve(url))
          .catch(() =>
            reject(
              new Error(
                "The image uploaded, but its URL could not be loaded. Check the Firebase Storage bucket configuration."
              )
            )
          )
          .finally(() => {
            callbacks.onTaskCreated?.(null);
          });
      }
    );
  });
}
