import { useEffect } from 'react';
import { FiX } from 'react-icons/fi';

const MediaViewer = ({ type, url, onClose }) => {
  // Close on escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  // Extract YouTube video ID if it's a YouTube URL
  const getYouTubeEmbedUrl = (url) => {
    if (!url) return null;

    // Match various YouTube URL formats
    const patterns = [
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/watch\?v=([a-zA-Z0-9_-]+)/,
      /(?:https?:\/\/)?(?:www\.)?youtu\.be\/([a-zA-Z0-9_-]+)/,
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/embed\/([a-zA-Z0-9_-]+)/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        return `https://www.youtube.com/embed/${match[1]}`;
      }
    }

    // If it's already an embed URL or a different video URL, return as is
    return url;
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

      {/* Media Content */}
      <div
        className="relative max-w-4xl w-full max-h-[90vh] bg-white rounded-xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {type === 'photo' && (
          <img
            src={url}
            alt="Task instruction"
            className="w-full h-auto max-h-[90vh] object-contain"
          />
        )}

        {type === 'video' && (
          <div className="relative w-full" style={{ paddingTop: '56.25%' }}>
            <iframe
              src={getYouTubeEmbedUrl(url)}
              className="absolute inset-0 w-full h-full"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title="Task instruction video"
            />
          </div>
        )}

        {type === 'explanation' && (
          <div className="p-8 max-h-[90vh] overflow-y-auto">
            <div className="bg-verdigris-50 border-l-4 border-verdigris p-6 rounded-r-lg">
              <h3 className="text-xl font-heading font-bold text-verdigris-900 mb-4">
                Explanation
              </h3>
              <p className="text-lg text-verdigris-900 font-body whitespace-pre-wrap leading-relaxed">
                {url}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MediaViewer;
