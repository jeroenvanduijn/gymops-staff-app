import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const Login = () => {
  const navigate = useNavigate();
  const { authorize, isLoading } = useApp();
  const [error, setError] = useState('');

  const handleLogin = async () => {
    try {
      setError('');
      const success = await authorize();
      if (success) {
        navigate('/');
      } else {
        setError('Er is iets misgegaan. Probeer het opnieuw.');
      }
    } catch (err) {
      setError('Er is een fout opgetreden.');
      console.error('Login error:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-black border-t-transparent mx-auto mb-6"></div>
          <p className="text-black font-heading font-bold uppercase tracking-wider">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white relative overflow-hidden">
      {/* Diamond Grid Background */}
      <div className="diamond-grid text-black absolute inset-0"></div>

      {/* Diagonal Color Block - Jonquil */}
      <div className="absolute top-0 right-0 w-full md:w-2/3 h-32 md:h-96 bg-jonquil diagonal-block opacity-90 z-0"></div>

      {/* Main Content */}
      <div className="relative z-10 h-screen flex flex-col">
        {/* Header with Logo */}
        <header className="px-4 md:px-16 pt-4 md:pt-16 pb-2 md:pb-8">
          <div className="mb-1">
            <div className="text-black">
              <h1 className="text-2xl md:text-6xl font-display font-bold leading-tight">
                GYMOPS
              </h1>
            </div>
          </div>
        </header>

        {/* Login Section */}
        <div className="flex-1 flex items-center justify-center px-4 md:px-16 pb-4 md:pb-16">
          <div className="max-w-2xl w-full">
            {/* Hero Text */}
            <div className="mb-4 md:mb-12 space-y-2 md:space-y-6">
              <h2 className="text-xl md:text-5xl font-display font-bold text-black leading-tight">
                JOUW GYM.<br />
                JOUW TEAM.<br />
                ÉÉN PLATFORM.
              </h2>

              <div className="space-y-1 md:space-y-3 max-w-xl">
                <p className="text-xs md:text-base font-heading font-bold text-black uppercase tracking-wider">
                  GYMOPS STAFF APP — DEMO
                </p>
                <p className="text-sm md:text-lg font-body text-black">
                  Start je shift. Maak impact.
                </p>
              </div>
            </div>

            {/* Login Form */}
            <div className="bg-white border-2 md:border-4 border-black p-4 md:p-12 max-w-lg shadow-xl">
              {error && (
                <div className="mb-4 p-3 bg-cinnabar text-white">
                  <p className="font-heading font-bold uppercase tracking-wide text-xs">{error}</p>
                </div>
              )}

              <div className="space-y-3 md:space-y-6">
                <div>
                  <h3 className="text-xs md:text-base font-heading font-bold text-black uppercase tracking-wider mb-1 md:mb-3">
                    DEMO OMGEVING
                  </h3>
                  <p className="text-xs md:text-base font-body text-black opacity-80">
                    Klik hieronder om de Staff App te verkennen met demo data.
                  </p>
                </div>

                <button
                  onClick={handleLogin}
                  disabled={isLoading}
                  className="w-full btn-primary flex items-center justify-center gap-2 md:gap-4 group text-xs md:text-base py-3 md:py-4"
                >
                  <svg className="w-4 h-4 md:w-6 md:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <span>START DEMO</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="px-4 md:px-16 pb-3 md:pb-8">
          <p className="text-[10px] md:text-xs text-black opacity-50 font-body uppercase tracking-wider">
            GymOps Staff App — Pulse Pakket — Demo
          </p>
        </footer>
      </div>

      {/* Bottom Right Diagonal Accent - Cinnabar */}
      <div className="absolute bottom-0 left-0 w-full md:w-1/2 h-24 md:h-64 bg-cinnabar opacity-80 z-0"
           style={{ clipPath: 'polygon(0 100%, 100% 15%, 100% 100%)' }}>
      </div>
    </div>
  );
};

export default Login;
