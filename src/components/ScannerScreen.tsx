import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Camera, CameraOff, Upload } from 'lucide-react';
import {
  BarcodeFormat,
  BinaryBitmap,
  DecodeHintType,
  HybridBinarizer,
  GlobalHistogramBinarizer,
  InvertedLuminanceSource,
  MultiFormatReader,
  RGBLuminanceSource,
} from '@zxing/library';
import { ScanItem } from '../types';
import { parseScanContent } from '../utils/qrParser';

interface ScannerScreenProps {
  onScanSuccess: (item: Omit<ScanItem, 'id' | 'timestamp'>) => void;
  soundEnabled: boolean;
  vibrateEnabled: boolean;
}

const supportedFormats = [
  BarcodeFormat.QR_CODE,
  BarcodeFormat.EAN_13,
  BarcodeFormat.EAN_8,
  BarcodeFormat.UPC_A,
  BarcodeFormat.UPC_E,
  BarcodeFormat.CODE_128,
  BarcodeFormat.CODE_39,
  BarcodeFormat.CODE_93,
  BarcodeFormat.ITF,
  BarcodeFormat.CODABAR,
  BarcodeFormat.DATA_MATRIX,
  BarcodeFormat.PDF_417,
  BarcodeFormat.AZTEC,
];

const decodeCanvas = (canvas: HTMLCanvasElement, robust = false) => {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || !canvas.width || !canvas.height) return null;

  const hints = new Map();
  hints.set(DecodeHintType.POSSIBLE_FORMATS, supportedFormats);
  hints.set(DecodeHintType.TRY_HARDER, true);

  // Live camera frames use one fast pass. Uploaded images get extra passes for
  // rotated, inverted, and differently illuminated QR/barcode images.
  const variants: HTMLCanvasElement[] = [canvas];
  if (robust) {
    for (const angle of [90, 180, 270]) {
      const rotated = document.createElement('canvas');
      const rotatedCtx = rotated.getContext('2d', { willReadFrequently: true });
      if (!rotatedCtx) continue;
      const swap = angle === 90 || angle === 270;
      rotated.width = swap ? canvas.height : canvas.width;
      rotated.height = swap ? canvas.width : canvas.height;
      rotatedCtx.translate(rotated.width / 2, rotated.height / 2);
      rotatedCtx.rotate((angle * Math.PI) / 180);
      rotatedCtx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
      variants.push(rotated);
    }
  }

  for (const variant of variants) {
    const variantCtx = variant.getContext('2d', { willReadFrequently: true });
    if (!variantCtx) continue;
    const imageData = variantCtx.getImageData(0, 0, variant.width, variant.height);

    // ImageData.data is RGBA (4 bytes per pixel), but ZXing's
    // RGBLuminanceSource expects a one-byte-per-pixel luminance matrix when
    // given Uint8ClampedArray. Convert explicitly before decoding.
    const rgba = imageData.data;
    const luminances = new Uint8ClampedArray(imageData.width * imageData.height);
    for (let pixel = 0; pixel < luminances.length; pixel++) {
      const offset = pixel * 4;
      const red = rgba[offset];
      const green = rgba[offset + 1];
      const blue = rgba[offset + 2];
      luminances[pixel] = Math.round(0.299 * red + 0.587 * green + 0.114 * blue);
    }
    const source = new RGBLuminanceSource(luminances, imageData.width, imageData.height);
    const sources = robust ? [source, new InvertedLuminanceSource(source)] : [source];

    for (const luminance of sources) {
      for (const Binarizer of [HybridBinarizer, GlobalHistogramBinarizer]) {
        const reader = new MultiFormatReader();
        reader.setHints(hints);
        try {
          const result = reader.decode(new BinaryBitmap(new Binarizer(luminance)));
          return { data: result.getText(), format: BarcodeFormat[result.getBarcodeFormat()] ?? 'UNKNOWN' };
        } catch {
          // Try the next binarizer/orientation/inversion before reporting failure.
        } finally {
          reader.reset();
        }
      }
    }
  }
  return null;
};

export const ScannerScreen: React.FC<ScannerScreenProps> = ({
  onScanSuccess,
  soundEnabled,
  vibrateEnabled,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [lastScannedText, setLastScannedText] = useState<string | null>(null);
  const [scanMode, setScanMode] = useState<'camera' | 'upload'>('camera');
  const [cameraRetry, setCameraRetry] = useState(0);
  const streamRef = useRef<MediaStream | null>(null);
  const lastScannedRef = useRef<string | null>(null);
  const onScanSuccessRef = useRef(onScanSuccess);
  const soundEnabledRef = useRef(soundEnabled);
  const vibrateEnabledRef = useRef(vibrateEnabled);

  useEffect(() => {
    onScanSuccessRef.current = onScanSuccess;
    soundEnabledRef.current = soundEnabled;
    vibrateEnabledRef.current = vibrateEnabled;
  }, [onScanSuccess, soundEnabled, vibrateEnabled]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopCamera();
      } else if (scanMode === 'camera') {
        setCameraRetry((value) => value + 1);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [scanMode, stopCamera]);

  const handleDetectedCode = useCallback((codeText: string, format = 'QR_CODE') => {
    if (!codeText || codeText === lastScannedRef.current) return;
    lastScannedRef.current = codeText;
    setLastScannedText(codeText);

    if (soundEnabledRef.current) {
      try {
        const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(950, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.12);
      } catch (e) {}
    }

    if (vibrateEnabledRef.current && navigator && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(120); } catch (e) {}
    }

    const parsed = parseScanContent(codeText, format);
    onScanSuccessRef.current({ ...parsed, content: codeText.trim(), rawFormat: format });

    window.setTimeout(() => {
      lastScannedRef.current = null;
      setLastScannedText(null);
    }, 3000);
  }, []);

  useEffect(() => {
    if (scanMode !== 'camera') {
      stopCamera();
      return;
    }

    let cancelled = false;
    let animationFrameId = 0;

    const scanFrame = () => {
      if (cancelled) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video && canvas && video.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA) {
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const result = decodeCanvas(canvas);
          if (result) handleDetectedCode(result.data, result.format);
        }
      }
      animationFrameId = requestAnimationFrame(scanFrame);
    };

    const startCamera = async () => {
      try {
        setErrorMessage(null);
        setHasPermission(null);
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera API is unavailable');
        let mediaStream: MediaStream;
        try {
          mediaStream = await navigator.mediaDevices.getUserMedia({
            audio: false,
            video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
          });
        } catch (firstError) {
          const errorName = firstError instanceof DOMException ? firstError.name : '';
          if (errorName !== 'OverconstrainedError' && errorName !== 'NotFoundError') throw firstError;
          mediaStream = await navigator.mediaDevices.getUserMedia({ audio: false, video: true });
        }
        if (cancelled) {
          mediaStream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = mediaStream;
        mediaStream.getVideoTracks().forEach((track) => { track.enabled = true; });
        const video = videoRef.current;
        if (!video) throw new Error('Camera preview element is not mounted');
        video.muted = true;
        video.autoplay = true;
        video.playsInline = true;
        video.srcObject = mediaStream;
        await video.play();
        if (cancelled) return;
        setHasPermission(true);
        animationFrameId = requestAnimationFrame(scanFrame);
      } catch (err) {
        stopCamera();
        if (!cancelled) {
          setHasPermission(false);
          const name = err instanceof DOMException ? err.name : '';
          setErrorMessage(name === 'NotAllowedError'
            ? 'Android camera permission was denied. Allow Camera access in app settings, then tap the camera icon to retry.'
            : 'Camera could not start in this Android WebView. Tap the camera icon to retry.');
        }
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      stopCamera();
    };
  }, [scanMode, cameraRetry, stopCamera, handleDetectedCode]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadMessage(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          setUploadMessage('Could not read this image. Try another image.');
          return;
        }
        ctx.drawImage(img, 0, 0);
        const result = decodeCanvas(canvas, true);
        if (result) handleDetectedCode(result.data, result.format);
        else setUploadMessage('No supported QR code or barcode detected. Try another clear image.');
      };
      img.onerror = () => setUploadMessage('Could not open this image. Try another image.');
      img.src = event.target?.result as string;
    };
    reader.onerror = () => setUploadMessage('Could not read this image. Try another image.');
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <>
      <style>{`@keyframes qr-scan { from { top: 8%; } to { top: 92%; } }`}</style>
      <div className="space-y-4 pb-24 animate-fade-in">
        <div className="flex bg-zinc-900 border border-zinc-800 p-1 rounded-2xl">
          <button
            onClick={() => { setScanMode('camera'); setCameraRetry((value) => value + 1); }}
            aria-label="Live camera"
            className={`flex-1 flex items-center justify-center py-2.5 rounded-xl text-xs font-bold transition-all ${scanMode === 'camera' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'}`}
          >
            <Camera className="w-4 h-4" />
          </button>
          <button
            onClick={() => setScanMode('upload')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-xl text-xs font-bold transition-all ${scanMode === 'upload' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'}`}
          >
            <Upload className="w-4 h-4" />
            <span>Upload Image</span>
          </button>
        </div>

        {scanMode === 'camera' && (
          <div className="relative overflow-hidden bg-black border border-zinc-800 rounded-3xl aspect-[3/4] max-h-[500px] shadow-2xl flex items-center justify-center">
            <video ref={videoRef} playsInline muted autoPlay className="absolute inset-0 w-full h-full object-cover opacity-100" />
            <canvas ref={canvasRef} className="hidden" />
            {hasPermission !== false && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="relative w-[58%] max-w-[220px] aspect-square">
                  <span className="absolute left-0 top-0 h-7 w-7 border-l-[5px] border-t-[5px] border-white rounded-tl-xl" />
                  <span className="absolute right-0 top-0 h-7 w-7 border-r-[5px] border-t-[5px] border-white rounded-tr-xl" />
                  <span className="absolute bottom-0 left-0 h-7 w-7 border-b-[5px] border-l-[5px] border-white rounded-bl-xl" />
                  <span className="absolute bottom-0 right-0 h-7 w-7 border-b-[5px] border-r-[5px] border-white rounded-br-xl" />
                  <span className="absolute left-[8%] right-[8%] top-[8%] h-[3px] rounded-full bg-white shadow-[0_0_9px_2px_rgba(255,255,255,0.45)] animate-[qr-scan_2s_ease-in-out_infinite_alternate]" />
                </div>
              </div>
            )}
            {hasPermission === false && (
              <div className="absolute inset-0 bg-black flex flex-col items-center justify-center gap-3 px-7 text-center">
                <CameraOff className="w-8 h-8 text-white" />
                <p className="text-sm font-semibold text-white">Camera permission is required</p>
                <p className="text-xs leading-relaxed text-zinc-400">Allow camera permission in your phone's app settings, then try again.</p>
                <button
                  type="button"
                  onClick={() => setCameraRetry((value) => value + 1)}
                  className="rounded-xl border border-zinc-600 bg-zinc-900 px-4 py-2 text-xs font-semibold text-white"
                >
                  Try again
                </button>
              </div>
            )}
          </div>
        )}

        {uploadMessage && (
          <div role="status" aria-live="polite" className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-xs text-zinc-200">
            {uploadMessage}
          </div>
        )}

        {scanMode === 'upload' && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 text-center space-y-5 shadow-xl">
            <div className="w-16 h-16 rounded-2xl bg-zinc-800 border border-zinc-700 mx-auto flex items-center justify-center text-white">
              <Upload className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white">Upload QR or Barcode Image</h3>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                Select any saved image containing a supported QR code or barcode from your device to decode instantly.
              </p>
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-3 bg-white hover:bg-zinc-200 text-black font-bold text-sm rounded-xl transition-all"
            >
              Select Image File
            </button>
          </div>
        )}
      </div>
    </>
  );
};
