import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FiSun, FiMoon, FiClock, FiLogOut, FiMessageSquare, FiBookOpen, FiBarChart2, FiCalendar, FiList, FiShield, FiUsers } from 'react-icons/fi';
import CalendarModal from '../components/CalendarModal';

const Home = () => {
  const navigate = useNavigate();
  const { user, managementMessage, personalMessage, signOut, unreadPoliciesCount } = useApp();
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-violet-50 pb-safe">
      {/* Header */}
      <div className="bg-white shadow-sm border-b-4 border-cinnabar">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-display font-display text-cinnabar">GYMOPS</h1>
            <p className="text-sm text-gray-600 font-body">Staff App</p>
          </div>
          <button
            onClick={signOut}
            className="flex items-center gap-2 text-gray-600 hover:text-cinnabar transition-colors"
          >
            <FiLogOut className="w-5 h-5" />
            <span className="text-sm font-semibold">Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Welcome Message */}
        <div className="mb-8 text-center relative">
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-4 w-12 h-12 diamond-accent opacity-20"></div>
          <h2 className="text-3xl font-heading font-heading text-gray-900 mb-2">
            Hey {user?.name?.split(' ')[0] || 'coach'} 👋
          </h2>
          <p className="text-gray-700 font-body text-lg font-medium">
            Jij maakt vandaag het verschil.<br />
            <span className="text-gray-600 text-base">Dankjewel dat jij helpt om onze community sterk en warm te houden.</span>
          </p>
        </div>

        {/* Personal Message */}
        {personalMessage && (
          <div className="mb-8 bg-violet-50 border-l-4 border-violet p-4 rounded-r-lg shadow-sm">
            <div className="flex items-start gap-3">
              <FiMessageSquare className="w-6 h-6 text-violet-700 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-heading font-bold text-violet-900 mb-1">
                  Persoonlijk bericht
                </h3>
                <p className="text-violet-800 text-sm whitespace-pre-wrap font-body">
                  {personalMessage}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Management Message */}
        {managementMessage && (
          <div className="mb-8 bg-jonquil-50 border-l-4 border-jonquil p-4 rounded-r-lg shadow-sm">
            <div className="flex items-start gap-3">
              <FiMessageSquare className="w-6 h-6 text-jonquil-700 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-heading font-bold text-jonquil-900 mb-1">
                  {managementMessage.title || 'Bericht van het team'}
                </h3>
                <p className="text-jonquil-800 text-sm whitespace-pre-wrap font-body">
                  {managementMessage.message}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Policy Training Alert */}
        {unreadPoliciesCount > 0 && (
          <div className="mb-6 bg-cinnabar text-white p-4 rounded-lg shadow-lg border-l-4 border-cinnabar-700">
            <div className="flex items-start gap-3">
              <div className="bg-white/20 p-2 rounded-lg flex-shrink-0">
                <FiShield className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-heading font-bold text-white text-base mb-1">
                  Even checken!
                </h3>
                <p className="text-white/95 font-body text-sm mb-3">
                  Er {unreadPoliciesCount === 1 ? 'is' : 'zijn'} <strong>{unreadPoliciesCount} nieuwe {unreadPoliciesCount === 1 ? 'update' : 'updates'}</strong> die je even moet bekijken.
                </p>
                <button
                  onClick={() => navigate('/policy-training')}
                  className="bg-white text-cinnabar font-heading font-bold px-4 py-2 text-sm rounded-lg hover:bg-gray-100 transition-colors flex items-center gap-2"
                >
                  <FiShield className="w-4 h-4" />
                  Bekijken
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Routine Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Opening Routine */}
          <button
            onClick={() => navigate('/checklist/opening')}
            className="group relative overflow-hidden bg-gradient-to-br from-jonquil via-jonquil-400 to-jonquil-500 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95"
          >
            <div className="absolute top-4 right-4 w-16 h-16 diamond-accent opacity-20"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            <div className="relative p-8 text-gray-900">
              <div className="flex flex-col items-center mb-4">
                <span className="text-[10px] uppercase tracking-[0.2em] text-gray-900/50 font-semibold mb-2">Opening routine</span>
                <div className="bg-black/10 backdrop-blur-sm p-4 rounded-lg transform -rotate-3 group-hover:rotate-3 transition-transform">
                  <FiSun className="w-12 h-12" />
                </div>
              </div>
              <h3 className="text-2xl font-heading font-bold mb-2">START DE DAG GOED</h3>
              <p className="text-gray-900/80 text-sm font-body font-medium">
                ☀️ Zorg voor een fijne start voor iedereen die binnenkomt.
              </p>
            </div>
          </button>

          {/* End of Shift Routine */}
          <button
            onClick={() => navigate('/checklist/shift')}
            className="group relative overflow-hidden bg-gradient-to-br from-verdigris via-verdigris-400 to-verdigris-500 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95"
          >
            <div className="absolute top-4 right-4 w-16 h-16 diamond-accent opacity-20"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            <div className="relative p-8 text-white">
              <div className="flex justify-center mb-4">
                <div className="bg-white/20 backdrop-blur-sm p-4 rounded-lg group-hover:rotate-45 transition-transform">
                  <FiClock className="w-12 h-12" />
                </div>
              </div>
              <h3 className="text-2xl font-heading font-bold mb-2">EIND VAN JE SHIFT</h3>
              <p className="text-white/90 text-sm font-body font-medium">
                🔁 Laat het netjes achter voor de volgende coach.
              </p>
            </div>
          </button>

          {/* Closing Routine */}
          <button
            onClick={() => navigate('/checklist/closing')}
            className="group relative overflow-hidden bg-gradient-to-br from-cinnabar via-cinnabar-400 to-cinnabar-500 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95"
          >
            <div className="absolute top-4 right-4 w-16 h-16 diamond-accent opacity-20"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            <div className="relative p-8 text-white">
              <div className="flex flex-col items-center mb-4">
                <span className="text-[10px] uppercase tracking-[0.2em] text-white/50 font-semibold mb-2">Closing routine</span>
                <div className="bg-white/20 backdrop-blur-sm p-4 rounded-lg transform rotate-3 group-hover:-rotate-3 transition-transform">
                  <FiMoon className="w-12 h-12" />
                </div>
              </div>
              <h3 className="text-2xl font-heading font-bold mb-2">SLUIT RUSTIG AF</h3>
              <p className="text-white/90 text-sm font-body font-medium">
                🌙 Zorg dat de gym klaar is voor morgen.
              </p>
            </div>
          </button>
        </div>

        {/* Team Support Section */}
        <div className="mt-8">
          <button
            onClick={() => navigate('/team-support')}
            className="w-full group relative overflow-hidden bg-gradient-to-br from-violet via-violet-400 to-violet-500 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02] active:scale-95"
          >
            <div className="absolute top-4 right-4 w-16 h-16 diamond-accent opacity-20"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            <div className="relative p-6 md:p-8 text-white flex items-center gap-6">
              <div className="bg-white/20 backdrop-blur-sm p-4 rounded-xl">
                <FiUsers className="w-10 h-10" />
              </div>
              <div className="text-left flex-1">
                <h3 className="text-2xl font-heading font-bold mb-1">TEAM SUPPORT</h3>
                <p className="text-white/90 text-sm font-body">
                  Verlof, reviews en trainingsmodules.
                </p>
              </div>
              <div className="text-white/60">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </button>
        </div>

        {/* Quick Links - Same style as Team Support */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Other Routines */}
          <button
            onClick={() => navigate('/other-routines')}
            className="w-full group relative overflow-hidden bg-gradient-to-br from-verdigris via-verdigris-400 to-verdigris-500 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02] active:scale-95"
          >
            <div className="absolute top-4 right-4 w-12 h-12 diamond-accent opacity-20"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            <div className="relative p-5 text-white flex items-center gap-4">
              <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                <FiList className="w-7 h-7" />
              </div>
              <div className="text-left flex-1">
                <h3 className="text-lg font-heading font-bold mb-0.5">EXTRA TAKEN</h3>
                <p className="text-white/90 text-sm font-body">Voor alles wat niet in de andere routines past.</p>
              </div>
              <div className="text-white/60">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </button>

          {/* Important Staff Links */}
          <button
            onClick={() => navigate('/important-links')}
            className="w-full group relative overflow-hidden bg-gradient-to-br from-verdigris via-verdigris-400 to-verdigris-500 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02] active:scale-95"
          >
            <div className="absolute top-4 right-4 w-12 h-12 diamond-accent opacity-20"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            <div className="relative p-5 text-white flex items-center gap-4">
              <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                <FiBookOpen className="w-7 h-7" />
              </div>
              <div className="text-left flex-1">
                <h3 className="text-lg font-heading font-bold mb-0.5">BELANGRIJKE LINKS</h3>
                <p className="text-white/90 text-sm font-body">Handige snelkoppelingen.</p>
              </div>
              <div className="text-white/60">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </button>

          {/* KPI Dashboard */}
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="w-full group relative overflow-hidden bg-gradient-to-br from-gray-700 via-gray-600 to-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02] active:scale-95"
          >
            <div className="absolute top-4 right-4 w-12 h-12 diamond-accent opacity-20"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            <div className="relative p-5 text-white flex items-center gap-4">
              <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                <FiBarChart2 className="w-7 h-7" />
              </div>
              <div className="text-left flex-1">
                <h3 className="text-lg font-heading font-bold mb-0.5">COACH KPI'S</h3>
                <p className="text-white/90 text-sm font-body">Inzicht in jouw groei.</p>
              </div>
              <div className="text-white/60">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </a>

          {/* Schedule */}
          <button
            onClick={() => setIsCalendarOpen(true)}
            className="w-full group relative overflow-hidden bg-gradient-to-br from-cinnabar via-cinnabar-400 to-cinnabar-500 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02] active:scale-95"
          >
            <div className="absolute top-4 right-4 w-12 h-12 diamond-accent opacity-20"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            <div className="relative p-5 text-white flex items-center gap-4">
              <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                <FiCalendar className="w-7 h-7" />
              </div>
              <div className="text-left flex-1">
                <h3 className="text-lg font-heading font-bold mb-0.5">ROOSTER & PLANNING</h3>
                <p className="text-white/90 text-sm font-body">Bekijk je lesrooster.</p>
              </div>
              <div className="text-white/60">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </button>

          {/* My Feedback */}
          <button
            onClick={() => navigate('/coaching-feedback')}
            className="w-full group relative overflow-hidden bg-gradient-to-br from-jonquil via-jonquil-400 to-jonquil-500 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02] active:scale-95"
          >
            <div className="absolute top-4 right-4 w-12 h-12 diamond-accent opacity-20"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            <div className="relative p-5 text-gray-900 flex items-center gap-4">
              <div className="bg-black/10 backdrop-blur-sm p-3 rounded-xl">
                <FiMessageSquare className="w-7 h-7" />
              </div>
              <div className="text-left flex-1">
                <h3 className="text-lg font-heading font-bold mb-0.5">MIJN LESFEEDBACK</h3>
                <p className="text-gray-900/80 text-sm font-body">Zie wat leden zeggen over jouw lessen.</p>
              </div>
              <div className="text-gray-900/60">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </button>

          {/* Policy Training */}
          <button
            onClick={() => navigate('/policy-training')}
            className="w-full group relative overflow-hidden bg-gradient-to-br from-cinnabar via-cinnabar-400 to-cinnabar-500 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02] active:scale-95"
          >
            <div className="absolute top-4 right-4 w-12 h-12 diamond-accent opacity-20"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            <div className="relative p-5 text-white flex items-center gap-4">
              <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                <FiShield className="w-7 h-7" />
              </div>
              <div className="text-left flex-1">
                <h3 className="text-lg font-heading font-bold mb-0.5">BELEID & UPDATES</h3>
                <p className="text-white/90 text-sm font-body">Nieuwe afspraken en processen.</p>
              </div>
              {unreadPoliciesCount > 0 && (
                <div className="bg-white text-cinnabar font-heading font-bold text-sm w-7 h-7 rounded-full flex items-center justify-center shadow-lg">
                  {unreadPoliciesCount}
                </div>
              )}
              <div className="text-white/60">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </button>
        </div>

        {/* Calendar Modal */}
        <CalendarModal
          isOpen={isCalendarOpen}
          onClose={() => setIsCalendarOpen(false)}
        />
      </div>
    </div>
  );
};

export default Home;
