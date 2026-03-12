import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { sheetsService } from '../utils/dummyDataService';
import { FiArrowLeft, FiExternalLink, FiLink, FiX } from 'react-icons/fi';

const ImportantLinks = () => {
  const navigate = useNavigate();
  const { user } = useApp();
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLink, setSelectedLink] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadLinks();
  }, []);

  const loadLinks = async () => {
    try {
      setLoading(true);
      setError(null);
      const spreadsheetId = import.meta.env.VITE_SPREADSHEET_ID;
      const linksData = await sheetsService.getImportantLinks(spreadsheetId);
      setLinks(linksData);
    } catch (err) {
      console.error('Error loading important links:', err);
      setError('Failed to load links. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLinkClick = (link) => {
    setSelectedLink(link);
  };

  const handleCloseModal = () => {
    setSelectedLink(null);
  };

  const handleVisitLink = () => {
    if (selectedLink?.url) {
      window.open(selectedLink.url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-violet-50 pb-safe">
      {/* Header */}
      <div className="bg-white shadow-sm border-b-4 border-verdigris">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-verdigris-700 hover:text-verdigris-900 transition-colors"
            >
              <FiArrowLeft className="w-5 h-5" />
              <span className="font-semibold">Back</span>
            </button>
            <div className="flex-1">
              <h1 className="text-xl font-display text-verdigris-700">Important Staff Links</h1>
              <p className="text-sm text-gray-600 font-body">Quick access to important resources</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-verdigris-700"></div>
            <p className="mt-4 text-gray-600 font-body">Loading links...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg">
            <p className="text-red-700 font-body">{error}</p>
            <button
              onClick={loadLinks}
              className="mt-2 text-red-700 underline hover:text-red-900"
            >
              Try again
            </button>
          </div>
        ) : links.length === 0 ? (
          <div className="text-center py-12">
            <FiLink className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 font-body">No links available yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {links.map((link, index) => (
              <button
                key={index}
                onClick={() => handleLinkClick(link)}
                className="group relative overflow-hidden bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 border-l-4 border-verdigris text-left"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="bg-verdigris-100 p-3 rounded-lg group-hover:bg-verdigris-200 transition-colors">
                      <FiLink className="w-6 h-6 text-verdigris-700" />
                    </div>
                    <FiExternalLink className="w-5 h-5 text-gray-400 group-hover:text-verdigris-700 transition-colors" />
                  </div>
                  <h3 className="font-heading font-bold text-gray-900 text-lg mb-2">
                    {link.title}
                  </h3>
                  {link.description && (
                    <p className="text-sm text-gray-600 font-body line-clamp-2">
                      {link.description}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedLink && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b-4 border-verdigris p-6 flex items-start justify-between">
              <div className="flex-1">
                <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">
                  {selectedLink.title}
                </h2>
              </div>
              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600 transition-colors ml-4"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              {selectedLink.description && (
                <div className="mb-6">
                  <h3 className="font-heading font-bold text-gray-900 mb-2">Description</h3>
                  <p className="text-gray-700 font-body whitespace-pre-wrap">
                    {selectedLink.description}
                  </p>
                </div>
              )}

              {selectedLink.url && (
                <div className="bg-gray-50 p-4 rounded-lg mb-6">
                  <h3 className="font-heading font-bold text-gray-900 mb-2 text-sm">Link</h3>
                  <p className="text-sm text-gray-600 font-mono break-all">
                    {selectedLink.url}
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={handleVisitLink}
                  className="flex-1 bg-verdigris hover:bg-verdigris-600 text-white font-heading font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <FiExternalLink className="w-5 h-5" />
                  Visit Link
                </button>
                <button
                  onClick={handleCloseModal}
                  className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-heading font-bold rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImportantLinks;
