import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { sheetsService } from '../utils/dummyDataService';
import { FiArrowLeft, FiClock, FiUser, FiAward, FiAlertTriangle, FiTool } from 'react-icons/fi';

const NOTE_TYPES = {
  'member-wins': {
    title: 'Member Wins',
    description: 'Alle gedeelde member successen',
    icon: FiAward,
    color: 'verdigris',
    noteKey: 'memberWins',
  },
  'injuries': {
    title: 'Blessures',
    description: 'Alle gemelde blessures',
    icon: FiAlertTriangle,
    color: 'cinnabar',
    noteKey: 'injuries',
  },
  'facility-issues': {
    title: 'Facility Issues',
    description: 'Alle gemelde facility problemen',
    icon: FiTool,
    color: 'jonquil',
    noteKey: 'otherIssues',
  },
};

const NotesOverview = () => {
  const navigate = useNavigate();
  const { type } = useParams();
  const { spreadsheetId } = useApp();

  const [notes, setNotes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const config = NOTE_TYPES[type];

  useEffect(() => {
    const loadNotes = async () => {
      if (!spreadsheetId || !config) return;

      setIsLoading(true);
      try {
        // Load more notes for the overview (50 instead of 10)
        const noteData = await sheetsService.getNoteHistory(spreadsheetId, config.noteKey, 50);
        setNotes(noteData);
      } catch (error) {
        console.error('Error loading notes:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadNotes();
  }, [spreadsheetId, config]);

  // Format timestamp for display
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '';
    try {
      const date = new Date(timestamp);
      return date.toLocaleDateString('nl-NL', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return timestamp;
    }
  };

  if (!config) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Onbekend notitie type</p>
          <button
            onClick={() => navigate('/team-support')}
            className="text-violet hover:underline"
          >
            Terug naar Team Support
          </button>
        </div>
      </div>
    );
  }

  const Icon = config.icon;

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* Header */}
      <div className={`bg-white shadow-sm border-b-4 border-${config.color}`}>
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/team-support')}
              className={`flex items-center gap-2 text-gray-600 hover:text-${config.color} transition-colors`}
            >
              <FiArrowLeft className="w-5 h-5" />
              <span className="text-sm font-semibold">Terug</span>
            </button>
            <div className="flex items-center gap-2">
              <Icon className={`w-6 h-6 text-${config.color}`} />
              <h1 className="text-xl font-heading font-bold text-gray-900">{config.title}</h1>
            </div>
            <div className="w-16"></div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Description */}
        <div className="mb-6 text-center">
          <p className="text-gray-600">{config.description}</p>
          <p className="text-sm text-gray-400 mt-1">Laatste 50 entries</p>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="bg-white rounded-xl shadow-sm p-4 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-3"></div>
                <div className="h-16 bg-gray-100 rounded"></div>
              </div>
            ))}
          </div>
        ) : notes.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <Icon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 font-body text-lg">Nog geen notities gevonden</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notes.map((note, index) => (
              <div
                key={index}
                className={`bg-white rounded-xl shadow-sm p-4 border-l-4 border-${config.color}`}
              >
                <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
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
                <p className="text-gray-700 font-body whitespace-pre-wrap">
                  {note.text}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotesOverview;
