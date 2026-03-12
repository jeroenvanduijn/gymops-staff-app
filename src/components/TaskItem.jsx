import { useState } from 'react';
import { FiCheck, FiImage, FiVideo, FiInfo, FiClock } from 'react-icons/fi';
import MediaViewer from './MediaViewer';

const formatLastCompleted = (isoDate) => {
  if (!isoDate) return null;
  try {
    const date = new Date(isoDate);
    if (isNaN(date.getTime())) return null;
    const months = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  } catch {
    return null;
  }
};

const TaskItem = ({ task, isCompleted, onToggle, lastCompleted }) => {
  const [showMedia, setShowMedia] = useState(false);
  const [mediaType, setMediaType] = useState(null);
  const [mediaUrl, setMediaUrl] = useState(null);

  const hasMedia = task.photoUrl || task.videoUrl;
  const hasExplanation = task.explanation && task.explanation.trim();
  const formattedDate = formatLastCompleted(lastCompleted);

  const handleMediaClick = (type, url) => {
    setMediaType(type);
    setMediaUrl(url);
    setShowMedia(true);
  };

  return (
    <>
      <div className={`task-item ${isCompleted ? 'completed' : ''}`}>
        <div className="flex items-start gap-4 w-full" onClick={() => onToggle(task.id)}>
          {/* Checkbox */}
          <div className="flex-shrink-0">
            <div
              className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all ${isCompleted
                  ? 'bg-verdigris border-verdigris'
                  : 'border-gray-300 bg-white'
                }`}
            >
              {isCompleted && <FiCheck className="w-4 h-4 text-white" />}
            </div>
          </div>

          {/* Task Content */}
          <div className="flex-1 min-w-0">
            <p
              className={`font-body font-medium ${isCompleted ? 'text-verdigris-800 line-through' : 'text-gray-900'
                }`}
            >
              {task.description}
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              {task.required && (
                <span className="inline-block text-xs bg-cinnabar-100 text-cinnabar-800 px-2 py-0.5 rounded font-bold">
                  Required
                </span>
              )}
              {formattedDate && (
                <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                  <FiClock className="w-3 h-3" />
                  Laatst: {formattedDate}
                </span>
              )}
            </div>
          </div>

          {/* Media & Info Buttons */}
          {(hasMedia || hasExplanation) && (
            <div
              className="flex gap-2 flex-shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              {hasExplanation && (
                <button
                  onClick={() => handleMediaClick('explanation', task.explanation)}
                  className="p-2 bg-verdigris-100 hover:bg-verdigris-200 text-verdigris-800 rounded-lg transition-colors"
                  title="Show explanation"
                >
                  <FiInfo className="w-5 h-5" />
                </button>
              )}
              {task.photoUrl && (
                <button
                  onClick={() => handleMediaClick('photo', task.photoUrl)}
                  className="p-2 bg-jonquil-100 hover:bg-jonquil-200 text-jonquil-800 rounded-lg transition-colors"
                  title="View photo"
                >
                  <FiImage className="w-5 h-5" />
                </button>
              )}
              {task.videoUrl && (
                <button
                  onClick={() => handleMediaClick('video', task.videoUrl)}
                  className="p-2 bg-violet-100 hover:bg-violet-200 text-violet-800 rounded-lg transition-colors"
                  title="View video"
                >
                  <FiVideo className="w-5 h-5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Media Viewer Modal */}
      {showMedia && (
        <MediaViewer
          type={mediaType}
          url={mediaUrl}
          onClose={() => setShowMedia(false)}
        />
      )}
    </>
  );
};

export default TaskItem;
