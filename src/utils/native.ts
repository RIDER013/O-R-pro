import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { Browser } from '@capacitor/browser';
import { Media } from '@capacitor-community/media';

export interface SaveAndShareFileOptions {
  fileName: string;
  base64OrText: string;
  mimeType: string;
  isBase64: boolean;
  dialogTitle: string;
}

export const saveAndShareFile = async ({
  fileName, base64OrText, mimeType, isBase64, dialogTitle,
}: SaveAndShareFileOptions): Promise<void> => {
  if (Capacitor.isNativePlatform()) {
    const result = await Filesystem.writeFile({
      path: fileName,
      data: base64OrText,
      directory: Directory.Cache,
      recursive: true,
    });
    if (!result.uri) throw new Error('The file could not be prepared for sharing.');
    await Share.share({ title: fileName, url: result.uri, dialogTitle });
    return;
  }

  let blob: Blob;
  if (isBase64) {
    const binary = atob(base64OrText);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    blob = new Blob([bytes], { type: mimeType });
  } else {
    blob = new Blob([base64OrText], { type: mimeType });
  }
  const objectUrl = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = fileName;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }
};

export const openExternalUrl = async (rawUrl: string): Promise<void> => {
  const url = rawUrl.trim().toLowerCase().startsWith('www.') ? 'https://' + rawUrl.trim() : rawUrl.trim();
  if (Capacitor.isNativePlatform()) {
    await Browser.open({ url });
  } else {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
};

export const saveImageToGallery = async (dataUrl: string, fileName: string): Promise<void> => {
  if (!Capacitor.isNativePlatform()) {
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    try {
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = fileName;
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } finally {
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    }
    return;
  }

  let { albums } = await Media.getAlbums();
  let album = albums.find((item) => item.name === 'Q-R Pro');
  if (!album) {
    await Media.createAlbum({ name: 'Q-R Pro' });
    ({ albums } = await Media.getAlbums());
    album = albums.find((item) => item.name === 'Q-R Pro');
  }
  if (!album) throw new Error('Could not access the Q-R Pro gallery album.');

  const extensionlessName = fileName.replace(/\\.png$/i, '');
  await Media.savePhoto({
    path: dataUrl,
    albumIdentifier: album.identifier,
    fileName: extensionlessName,
  });
};
