import { useEffect } from 'react';
import { FiX } from 'react-icons/fi';

const CalendarModal = ({ isOpen, onClose }) => {
  // Close on escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleEscape);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
    }

    return () => {
      window.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 animate-fadeIn"
      onClick={onClose}
    >
      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 bg-cinnabar hover:bg-cinnabar-600 text-white rounded-full transition-colors z-10 shadow-lg"
      >
        <FiX className="w-6 h-6" />
      </button>

      {/* Calendar Content */}
      <div
        className="relative w-full max-w-6xl h-[80vh] bg-white rounded-xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-cinnabar to-cinnabar-600 p-4">
          <h2 className="text-xl font-heading font-bold text-white">Schedule - CrossFit Leiden</h2>
          <p className="text-sm text-white/90 font-body">Planning & class schedule</p>
        </div>

        {/* Google Calendar Embed */}
        <iframe
          src="https://calendar.google.com/calendar/embed?src=cm9zdGVyQGNyb3NzZml0bGVpZGVuLmNvbQ&ctz=Europe%2FAmsterdam&showTitle=0&showPrint=0&showCalendars=0&mode=WEEK"
          className="w-full h-[calc(100%-4rem)] border-0"
          frameBorder="0"
          scrolling="yes"
          title="CrossFit Leiden Rooster"
        />
      </div>
    </div>
  );
};

export default CalendarModal;
