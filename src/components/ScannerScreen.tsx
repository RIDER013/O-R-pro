import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Camera, CameraOff, Upload, Zap, RefreshCw, AlertCircle, CheckCircle2, ScanLine } from 'lucide-react';
import jsQR from 'jsqr';
import { ScanItem, ScanType } from '../types';

interface ScannerScreenProps {
  onScanSuccess: (item: Omit<ScanItem, 'id' | 'timestamp'>) => void;
  soundEnabled: boolean;
  vibrateEnabled: boolean;
}

export const ScannerScreen: React.FC<ScannerScreenProps> = ({
  onScanSuccess,
  soundEnabled,
  vibrateEnabled,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(true);
  const [torchOn, setTorchOn] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastScannedText, setLastScannedText] = useState<string | null>(null);
  const [scanMode, setScanMode] = useState<'camera' | 'upload'>('camera');
  const [stream, setStream] = useState<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  }, [stream]);

  const handleDetectedCode = useCallback((codeText: string, format = 'QR_CODE') => {
    if (!codeText || codeText === lastScannedText) return;
    setLastScannedText(codeText);

    // Play feedback
    if (soundEnabled) {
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
      } catch (e) {
        // audio context failed
      }
    }

    if (vibrateEnabled && navigator && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(120);
      } catch (e) {
        // vibrate failed
      }
    }

    // Determine type
    let type: ScanType = 'text';
    let title = 'Scanned Text';
    let metadata: ScanItem['metadata'] = undefined;

    if (codeText.startsWith('http://') || codeText.startsWith('https://')) {
      type = 'url';
      title = new URL(codeText).hostname;
    } else if (codeText.startsWith('WIFI:')) {
      type = 'wifi';
      title = 'Wi-Fi Network';
      // Parse Wi-Fi SSID
      const ssidMatch = codeText.match(/S:([^;]+);/);
      const passMatch = codeText.match(/P:([^;]+);/);
      const encMatch = codeText.match(/T:([^;]+);/);
      metadata = {
        ssid: ssidMatch ? ssidMatch[1] : 'Unknown Network',
        password: passMatch ? passMatch[1] : '',
        encryption: encMatch ? encMatch[1] : 'WPA',
      };
      title = `Wi-Fi: ${metadata.ssid}`;
    } else if (codeText.startsWith('MAILTO:') || codeText.includes('@')) {
      type = 'email';
      title = 'Email Address';
    } else if (codeText.startsWith('TEL:')) {
      type = 'phone';
      title = 'Phone Number';
    } else if (/^\d{8,14}$/.test(codeText)) {
      type = 'barcode';
      title = `Barcode (${format})`;
    }

    onScanSuccess({
      type,
      content: codeText,
      title,
      rawFormat: format,
      metadata,
    });

    // Reset last scanned after 3 seconds
    setTimeout(() => {
      setLastScannedText(null);
    }, 3000);
  }, [lastScannedText, onScanSuccess, soundEnabled, vibrateEnabled]);

  // Start camera stream
  useEffect(() => {
    if (scanMode !== 'camera') {
      stopCamera();
      return;
    }

    let animationFrameId: number;

    const startCamera = async () => {
      try {
        setErrorMessage(null);
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        setStream(mediaStream);
        setHasPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play();
        }

        // Scanning loop
        const scanFrame = () => {
          if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            if (canvas) {
              const ctx = canvas.getContext('2d', { willReadFrequently: true });
              if (ctx) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const code = jsQR(imageData.data, imageData.width, imageData.height, {
                  inversionAttempts: 'dontInvert',
                });

                if (code) {
                  handleDetectedCode(code.data, 'QR_CODE');
                }
              }
            }
          }
          animationFrameId = requestAnimationFrame(scanFrame);
        };

        animationFrameId = requestAnimationFrame(scanFrame);
      } catch (err) {
        console.error('Camera access error:', err);
        setHasPermission(false);
        setErrorMessage('Camera access was denied or is unavailable on this device.');
      }
    };

    startCamera();

    return () => {
      stopCamera();
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [scanMode, stopCamera, handleDetectedCode]);

  // Handle file upload scanning
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'attemptBoth',
        });

        if (code) {
          handleDetectedCode(code.data, 'UPLOADED_QR');
        } else {
          // If no QR code found, check if it's a barcode or sample text
          alert('No valid QR code detected in the uploaded image. Try another clear image.');
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };


  return (
    <div className="space-y-4 pb-24 animate-fade-in">
      {/* Top Switcher */}
      <div className="flex bg-zinc-900 border border-zinc-800 p-1 rounded-2xl">
        <button
          onClick={() => setScanMode('camera')}
          aria-label="Live camera"
          className={`flex-1 flex items-center justify-center py-2.5 rounded-xl text-xs font-bold transition-all ${
            scanMode === 'camera'
              ? 'bg-emerald-500 text-zinc-950 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Camera className="w-4 h-4" />
        </button>

        <button
          onClick={() => setScanMode('upload')}
          className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
            scanMode === 'upload'
              ? 'bg-emerald-500 text-zinc-950 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Upload className="w-4 h-4" />
          <span>Upload Image</span>
        </button>

      </div>

      {/* Camera Viewfinder */}
      {scanMode === 'camera' && (
        <div className="relative overflow-hidden bg-black border border-zinc-800 rounded-3xl aspect-[3/4] max-h-[500px] shadow-2xl flex items-center justify-center">
          <video
            ref={videoRef}
            playsInline
            muted
            className="absolute inset-0 w-full h-full object-cover"
          />
          <canvas ref={canvasRef} className="hidden" />

          {/* White scanner corners and scanning line, matching the Home screen */}
          {hasPermission !== false && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="absolute inset-4 flex items-center justify-center text-white">
                <ScanLine className="w-full h-full stroke-[1.5]" />
                <span className="absolute left-0 right-0 top-1/2 h-[3px] bg-white rounded-full shadow-[0_0_12px_3px_rgba(255,255,255,0.55)]" />
              </div>
            </div>
          )}

          {/* Plain black screen with a small crossed-camera icon when camera is unavailable */}
          {hasPermission === false && (
            <div className="absolute inset-0 bg-black flex items-center justify-center">
              <CameraOff className="w-7 h-7 text-white" />
            </div>
          )}

        </div>
      )}

      {/* Upload Mode View */}
      {scanMode === 'upload' && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 text-center space-y-5 shadow-xl">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 mx-auto flex items-center justify-center text-emerald-400">
            <Upload className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Upload QR or Barcode Image</h3>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto">
              Select any saved image containing a QR code or barcode from your device to decode instantly.
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold text-sm rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all"
          >
            Select Image File
          </button>
        </div>
      )}

    </div>
  );
};
