import { useState, useEffect } from 'react';
import { FiDownload, FiX, FiSmartphone } from 'react-icons/fi';

const PWAInstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // Check if already installed (standalone mode)
    const standalone = window.matchMedia('(display-mode: standalone)').matches
      || window.navigator.standalone === true;
    setIsStandalone(standalone);

    // Check if iOS
    const ios = /iphone|ipad|ipod/.test(navigator.userAgent.toLowerCase());
    setIsIOS(ios);

    // Check if user dismissed before (within last 7 days)
    const dismissed = localStorage.getItem('pwa_prompt_dismissed');
    if (dismissed) {
      const dismissedDate = new Date(dismissed);
      const now = new Date();
      const daysDiff = (now - dismissedDate) / (1000 * 60 * 60 * 24);
      if (daysDiff < 7) return;
    }

    // Listen for beforeinstallprompt (Android/Desktop Chrome)
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Show prompt after a short delay (better UX)
      setTimeout(() => setShowPrompt(true), 3000);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    // For iOS, show custom prompt after delay
    if (ios && !standalone) {
      setTimeout(() => setShowPrompt(true), 5000);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setShowPrompt(false);
      }
      setDeferredPrompt(null);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwa_prompt_dismissed', new Date().toISOString());
  };

  // Don't show if already installed
  if (isStandalone || !showPrompt) return null;

  // iOS-specific instructions
  if (isIOS) {
    return (
      <div className="fixed bottom-4 left-4 right-4 z-[9998] animate-slide-up">
        <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden max-w-md mx-auto">
          <div className="bg-gradient-to-r from-verdigris to-verdigris-600 p-4 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-xl">
                  <FiSmartphone className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-heading font-bold">Install App</h3>
                  <p className="text-sm text-white/90">Add to your home screen</p>
                </div>
              </div>
              <button
                onClick={handleDismiss}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="p-4">
            <p className="text-gray-600 text-sm font-body mb-3">
              Install the Staff App for quick access:
            </p>
            <ol className="text-sm text-gray-700 space-y-2 font-body">
              <li className="flex items-center gap-2">
                <span className="bg-verdigris text-white w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold">1</span>
                <span>Tap the <strong>Share</strong> button below</span>
                <svg className="w-5 h-5 text-verdigris" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              </li>
              <li className="flex items-center gap-2">
                <span className="bg-verdigris text-white w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold">2</span>
                <span>Scroll and tap <strong>"Add to Home Screen"</strong></span>
              </li>
              <li className="flex items-center gap-2">
                <span className="bg-verdigris text-white w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold">3</span>
                <span>Tap <strong>"Add"</strong> to confirm</span>
              </li>
            </ol>
          </div>
        </div>
      </div>
    );
  }

  // Android/Desktop prompt
  return (
    <div className="fixed bottom-4 left-4 right-4 z-[9998] animate-slide-up">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden max-w-md mx-auto">
        <div className="p-4 flex items-center gap-4">
          <div className="bg-gradient-to-br from-verdigris to-verdigris-600 p-3 rounded-xl text-white flex-shrink-0">
            <FiDownload className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="font-heading font-bold text-gray-900">Install Staff App</h3>
            <p className="text-sm text-gray-600 font-body">Quick access from your home screen</p>
          </div>
          <button
            onClick={handleDismiss}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>
        <div className="px-4 pb-4 flex gap-3">
          <button
            onClick={handleDismiss}
            className="flex-1 py-2 px-4 border border-gray-300 rounded-xl text-gray-700 font-heading font-bold text-sm hover:bg-gray-50 transition-colors"
          >
            Not now
          </button>
          <button
            onClick={handleInstall}
            className="flex-1 py-2 px-4 bg-verdigris text-white rounded-xl font-heading font-bold text-sm hover:bg-verdigris-600 transition-colors flex items-center justify-center gap-2"
          >
            <FiDownload className="w-4 h-4" />
            Install
          </button>
        </div>
      </div>
    </div>
  );
};

export default PWAInstallPrompt;
