"use client";

/** Uploads a file to the authenticated upload endpoint with progress reporting. */
export function uploadImage(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<{ url: string; name: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/upload");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      let json: { url?: string; name?: string; error?: string } = {};
      try {
        json = JSON.parse(xhr.responseText || "{}");
      } catch {
        /* ignore */
      }
      if (xhr.status >= 200 && xhr.status < 300 && json.url) {
        resolve({ url: json.url, name: json.name || "" });
      } else {
        reject(new Error(json.error || `Upload failed (${xhr.status}).`));
      }
    };
    xhr.onerror = () => reject(new Error("Network error during upload."));
    const fd = new FormData();
    fd.append("file", file);
    xhr.send(fd);
  });
}

export const ACCEPTED = "image/jpeg,image/png,image/webp";
export const MAX_MB = 5;

export function validateImageFile(file: File): string | null {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type.toLowerCase())) {
    return `${file.name}: only JPG, PNG and WEBP images are allowed.`;
  }
  if (file.size > MAX_MB * 1024 * 1024) {
    return `${file.name}: exceeds the 5 MB limit.`;
  }
  return null;
}
