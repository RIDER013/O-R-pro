import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Camera, CameraOff, Upload, Zap, RefreshCw, AlertCircle, Sparkles, CheckCircle2, Shield } from 'lucide-react';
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
  const [scanMode, setScanMode] = useState<'camera' | 'upload' | 'simulate'>('camera');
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
        setScanMode('upload');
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

  const handleSimulateScan = (sample: { type: ScanType; content: string; title: string }) => {
    handleDetectedCode(sample.content, 'SIMULATED');
  };

  const sampleScans = [
    { type: 'url' as ScanType, title: 'RIDER Web Portal', content: 'https://rider-scanner.pro/welcome' },
    { type: 'wifi' as ScanType, title: 'RIDER Secure 5G', content: 'WIFI:S:RIDER_5G;T:WPA;P:riderpass2026;;' },
    { type: 'barcode' as ScanType, title: 'Product Barcode #890123', content: '8901030852031' },
    { type: 'email' as ScanType, title: 'Support Desk', content: 'mailto:support@rider-scanner.pro?subject=Help' },
  ];

  return (
    <div className="space-y-4 pb-24 animate-fade-in">
      {/* Top Switcher */}
      <div className="flex bg-zinc-900 border border-zinc-800 p-1 rounded-2xl">
        <button
          onClick={() => setScanMode('camera')}
          className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
            scanMode === 'camera'
              ? 'bg-emerald-500 text-zinc-950 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Camera className="w-4 h-4" />
          <span>Live Camera</span>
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

        <button
          onClick={() => setScanMode('simulate')}
          className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
            scanMode === 'simulate'
              ? 'bg-emerald-500 text-zinc-950 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Demo Scans</span>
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

          {/* Scanner Targeting Laser Overlay */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="relative w-64 h-64 border-2 border-emerald-500/60 rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(16,185,129,0.2)]">
              {/* Corner reticles */}
              <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl-xl" />
              <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr-xl" />
              <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl-xl" />
              <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br-xl" />
              {/* Laser scanning line */}
              <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-pulse shadow-[0_0_15px_#10b981] top-1/2" />
            </div>
          </div>

          {/* Error / Permission Overlay */}
          {hasPermission === false && (
            <div className="absolute inset-0 bg-zinc-950/95 flex flex-col items-center justify-center p-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <CameraOff className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white">Camera Access Required</h3>
                <p className="text-xs text-zinc-400 max-w-xs">
                  {errorMessage || 'Camera is disabled or unavailable. You can upload an image or use demo scans.'}
                </p>
              </div>
              <button
                onClick={() => setScanMode('upload')}
                className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold text-xs rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all"
              >
                Switch to Image Upload
              </button>
            </div>
          )}

          {/* Bottom viewfinder HUD */}
          <div className="absolute bottom-4 inset-x-4 flex items-center justify-between px-4 py-3 bg-zinc-950/80 backdrop-blur-md border border-zinc-800/80 rounded-2xl text-xs text-zinc-300">
            <div className="flex items-center space-x-2">
              <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping" />
              <span className="font-mono text-emerald-400 font-bold">RIDER OPTICAL DECODER</span>
            </div>
            <span className="text-zinc-500">Auto-detecting...</span>
          </div>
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

      {/* Demo / Simulation Mode View */}
      {scanMode === 'simulate' && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center space-x-2 text-emerald-400">
            <Sparkles className="w-5 h-5" />
            <h3 className="font-bold text-white text-base">Quick Demo Scans</h3>
          </div>
          <p className="text-xs text-zinc-400">
            Click any sample below to test instant QR and barcode decoding and view detailed actions:
          </p>

          <div className="space-y-2.5">
            {sampleScans.map((sample, idx) => (
              <div
                key={idx}
                onClick={() => handleSimulateScan(sample)}
                className="group bg-zinc-950 hover:bg-zinc-850 border border-zinc-800 hover:border-emerald-500/40 rounded-2xl p-4 transition-all cursor-pointer flex items-center justify-between"
              >
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">
                    {sample.title}
                  </div>
                  <div className="text-xs text-zinc-400 font-mono truncate max-w-[260px]">
                    {sample.content}
                  </div>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
                  Scan Now
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info Notice */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4 flex items-start space-x-3 text-xs text-zinc-400">
        <Shield className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-white">Privacy Guarantee:</strong> All scan processing happens 100% locally on your device. No images or scan data are ever uploaded to external servers.
        </div>
      </div>
    </div>
  );
};
