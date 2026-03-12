import { useEffect, useState } from 'react';
import { FiX, FiClock, FiUser } from 'react-icons/fi';

/**
 * Modal to display historical notes for a specific note type
 * @param {boolean} isOpen - Whether the modal is open
 * @param {function} onClose - Function to close the modal
 * @param {string} title - Title for the modal (e.g., "Lounge notes")
 * @param {Array} notes - Array of note objects with { text, timestamp, userName }
 * @param {boolean} loading - Whether notes are being loaded
 */
const NotesHistoryModal = ({ isOpen, onClose, title, notes = [], loading = false }) => {
  // Close on escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      window.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Format timestamp for display
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '';
    try {
      const date = new Date(timestamp);
      return date.toLocaleDateString('nl-NL', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return timestamp;
    }
  };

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

      {/* Modal Content */}
      <div
        className="relative w-full max-w-lg max-h-[80vh] bg-white rounded-xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-violet to-violet-600 p-4">
          <h2 className="text-xl font-heading font-bold text-white">{title}</h2>
          <p className="text-sm text-white/90 font-body">Laatste 10 notities</p>
        </div>

        {/* Notes List */}
        <div className="p-4 overflow-y-auto max-h-[60vh]">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                  <div className="h-16 bg-gray-100 rounded"></div>
                </div>
              ))}
            </div>
          ) : notes.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-gray-400 mb-2">
                <FiClock className="w-12 h-12 mx-auto" />
              </div>
              <p className="text-gray-500 font-body">Nog geen notities gevonden</p>
            </div>
          ) : (
            <div className="space-y-4">
              {notes.map((note, index) => (
                <div
                  key={index}
                  className="bg-gray-50 rounded-lg p-4 border-l-4 border-violet"
                >
                  <div className="flex items-center gap-4 text-xs text-gray-500 mb-2">
                    <span className="flex items-center gap-1">
                      <FiClock className="w-3 h-3" />
                      {formatTimestamp(note.timestamp)}
                    </span>
                    {note.userName && (
                      <span className="flex items-center gap-1">
                        <FiUser className="w-3 h-3" />
                        {note.userName}
                      </span>
                    )}
                  </div>
                  <p className="text-gray-700 font-body text-sm whitespace-pre-wrap">
                    {note.text}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t p-4 bg-gray-50">
          <button
            onClick={onClose}
            className="w-full bg-violet text-white font-heading font-bold py-2 px-4 rounded-lg hover:bg-violet-600 transition-colors"
          >
            Sluiten
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotesHistoryModal;
