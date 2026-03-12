import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';
import {
    FiArrowLeft,
    FiClock,
    FiCheckCircle,
    FiAlertTriangle,
    FiTool,
} from 'react-icons/fi';

const FREQUENCY_LABELS = {
    weekly: 'Wekelijks',
    monthly: 'Maandelijks',
    quarterly: 'Kwartaal',
    yearly: 'Jaarlijks',
};

const FREQUENCY_COLORS = {
    weekly: 'bg-blue-100 text-blue-700',
    monthly: 'bg-purple-100 text-purple-700',
    quarterly: 'bg-orange-100 text-orange-700',
    yearly: 'bg-red-100 text-red-700',
};

const SECTION_ORDER = [
    'Algemeen - materiaal op orde',
    'Apparatuur - lichte schoonmaak',
    'Signaleren',
    'Concept2 & bikes',
    'Barbells',
    'Zandzakken',
    'Storage & vaste plekken',
    'Overig',
    'Kwartaal - Groot onderhoud',
];

const formatDate = (isoDate) => {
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

const getDaysAgo = (isoDate) => {
    if (!isoDate) return null;
    try {
        const date = new Date(isoDate);
        if (isNaN(date.getTime())) return null;
        const now = new Date();
        const diffMs = now - date;
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        if (diffDays === 0) return 'vandaag';
        if (diffDays === 1) return 'gisteren';
        return `${diffDays} dagen geleden`;
    } catch {
        return null;
    }
};

const getStatusInfo = (isoDate, frequency) => {
    if (!isoDate) return { status: 'unknown', color: 'text-gray-400', bg: 'bg-gray-50' };

    const date = new Date(isoDate);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

    const thresholds = {
        weekly: { ok: 7, warning: 14 },
        monthly: { ok: 31, warning: 45 },
        quarterly: { ok: 92, warning: 120 },
        yearly: { ok: 365, warning: 400 },
    };

    const t = thresholds[frequency] || thresholds.weekly;

    if (diffDays <= t.ok) return { status: 'ok', color: 'text-green-600', bg: 'bg-green-50 border-green-200' };
    if (diffDays <= t.warning) return { status: 'warning', color: 'text-orange-600', bg: 'bg-orange-50 border-orange-200' };
    return { status: 'overdue', color: 'text-red-600', bg: 'bg-red-50 border-red-200' };
};

const MaintenanceOverview = () => {
    const navigate = useNavigate();
    const { getAllMaintenanceTasks, getMaintenanceLastCompleted } = useApp();
    const toast = useToast();

    const [tasks, setTasks] = useState([]);
    const [lastCompleted, setLastCompleted] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [filterFrequency, setFilterFrequency] = useState('all');

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                const [tasksData, lastCompletedData] = await Promise.all([
                    getAllMaintenanceTasks(),
                    getMaintenanceLastCompleted(),
                ]);
                setTasks(tasksData);
                setLastCompleted(lastCompletedData || {});
            } catch (error) {
                console.error('Error loading maintenance overview:', error);
                toast.error('Fout bij laden van onderhoudsdata');
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, [getAllMaintenanceTasks, getMaintenanceLastCompleted, toast]);

    // Group tasks by section
    const groupedTasks = {};
    const filteredTasks = filterFrequency === 'all'
        ? tasks
        : tasks.filter(t => t.frequency === filterFrequency);

    filteredTasks.forEach(task => {
        const section = task.section || 'Overig';
        if (!groupedTasks[section]) groupedTasks[section] = [];
        groupedTasks[section].push(task);
    });

    // Sort sections by predefined order
    const sortedSections = Object.keys(groupedTasks).sort((a, b) => {
        const ia = SECTION_ORDER.indexOf(a);
        const ib = SECTION_ORDER.indexOf(b);
        if (ia === -1 && ib === -1) return a.localeCompare(b);
        if (ia === -1) return 1;
        if (ib === -1) return -1;
        return ia - ib;
    });

    // Stats
    const totalTasks = filteredTasks.length;
    const tasksWithData = filteredTasks.filter(t => lastCompleted[t.id]).length;
    const overdueTasks = filteredTasks.filter(t => {
        const info = getStatusInfo(lastCompleted[t.id], t.frequency);
        return info.status === 'overdue' || info.status === 'unknown';
    }).length;

    // Available frequencies
    const frequencies = [...new Set(tasks.map(t => t.frequency))].sort();

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
                    <p className="text-gray-600 font-body">Overzicht laden...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm border-b-4 border-orange-500 sticky top-0 z-10">
                <div className="max-w-4xl mx-auto px-4 py-3">
                    <div className="flex items-center justify-between mb-2">
                        <button
                            onClick={() => navigate('/')}
                            className="flex items-center gap-2 text-gray-600 hover:text-cinnabar transition-colors"
                        >
                            <FiArrowLeft className="w-5 h-5" />
                            <span className="text-sm font-semibold">Terug</span>
                        </button>
                    </div>
                    <h1 className="text-lg font-heading font-bold text-gray-900 flex items-center gap-2">
                        <FiTool className="w-5 h-5 text-orange-500" />
                        Onderhoud Overzicht
                    </h1>
                    <p className="text-xs text-gray-500 font-body mt-1">
                        Alle taken en wanneer ze voor het laatst zijn uitgevoerd
                    </p>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 py-4">
                {/* Stats Bar */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="bg-white rounded-lg p-3 text-center shadow-sm border">
                        <p className="text-2xl font-heading font-bold text-gray-900">{totalTasks}</p>
                        <p className="text-xs text-gray-500 font-body">Totaal taken</p>
                    </div>
                    <div className="bg-white rounded-lg p-3 text-center shadow-sm border">
                        <p className="text-2xl font-heading font-bold text-green-600">{tasksWithData}</p>
                        <p className="text-xs text-gray-500 font-body">Geregistreerd</p>
                    </div>
                    <div className="bg-white rounded-lg p-3 text-center shadow-sm border">
                        <p className="text-2xl font-heading font-bold text-red-600">{overdueTasks}</p>
                        <p className="text-xs text-gray-500 font-body">Aandacht nodig</p>
                    </div>
                </div>

                {/* Frequency Filter */}
                <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
                    <button
                        onClick={() => setFilterFrequency('all')}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${filterFrequency === 'all'
                                ? 'bg-orange-500 text-white'
                                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                            }`}
                    >
                        Alle ({tasks.length})
                    </button>
                    {frequencies.map(freq => (
                        <button
                            key={freq}
                            onClick={() => setFilterFrequency(freq)}
                            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${filterFrequency === freq
                                    ? 'bg-orange-500 text-white'
                                    : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                                }`}
                        >
                            {FREQUENCY_LABELS[freq] || freq} ({tasks.filter(t => t.frequency === freq).length})
                        </button>
                    ))}
                </div>

                {/* Task Sections */}
                <div className="space-y-4">
                    {sortedSections.map(section => (
                        <div key={section} className="bg-white rounded-xl shadow-sm border overflow-hidden">
                            <div className="bg-gray-50 px-4 py-3 border-b">
                                <h2 className="font-heading font-bold text-gray-900 text-sm">{section}</h2>
                                <p className="text-xs text-gray-500 font-body">
                                    {groupedTasks[section].length} taken
                                </p>
                            </div>
                            <div className="divide-y divide-gray-100">
                                {groupedTasks[section].map(task => {
                                    const date = lastCompleted[task.id];
                                    const formatted = formatDate(date);
                                    const daysAgo = getDaysAgo(date);
                                    const statusInfo = getStatusInfo(date, task.frequency);

                                    return (
                                        <div key={task.id} className={`px-4 py-3 ${statusInfo.bg} border-l-4 ${statusInfo.status === 'ok' ? 'border-l-green-400' :
                                                statusInfo.status === 'warning' ? 'border-l-orange-400' :
                                                    statusInfo.status === 'overdue' ? 'border-l-red-400' :
                                                        'border-l-gray-300'
                                            }`}>
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-body font-medium text-gray-900">
                                                        {task.description}
                                                    </p>
                                                    <div className="flex flex-wrap items-center gap-2 mt-1">
                                                        <span className={`inline-block text-xs px-2 py-0.5 rounded font-semibold ${FREQUENCY_COLORS[task.frequency] || 'bg-gray-100 text-gray-600'}`}>
                                                            {FREQUENCY_LABELS[task.frequency] || task.frequency}
                                                        </span>
                                                        {formatted ? (
                                                            <span className={`inline-flex items-center gap-1 text-xs ${statusInfo.color}`}>
                                                                <FiClock className="w-3 h-3" />
                                                                {formatted}
                                                                <span className="text-gray-400">({daysAgo})</span>
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                                                                <FiAlertTriangle className="w-3 h-3" />
                                                                Nog niet geregistreerd
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex-shrink-0 mt-0.5">
                                                    {statusInfo.status === 'ok' && <FiCheckCircle className="w-5 h-5 text-green-500" />}
                                                    {statusInfo.status === 'warning' && <FiClock className="w-5 h-5 text-orange-500" />}
                                                    {statusInfo.status === 'overdue' && <FiAlertTriangle className="w-5 h-5 text-red-500" />}
                                                    {statusInfo.status === 'unknown' && <FiAlertTriangle className="w-5 h-5 text-gray-300" />}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Legend */}
                <div className="mt-6 p-4 bg-white rounded-xl shadow-sm border">
                    <h3 className="font-heading font-bold text-gray-900 text-sm mb-3">Legenda</h3>
                    <div className="grid grid-cols-2 gap-2 text-xs font-body">
                        <div className="flex items-center gap-2">
                            <FiCheckCircle className="w-4 h-4 text-green-500" />
                            <span className="text-gray-600">Op schema</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <FiClock className="w-4 h-4 text-orange-500" />
                            <span className="text-gray-600">Bijna verlopen</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <FiAlertTriangle className="w-4 h-4 text-red-500" />
                            <span className="text-gray-600">Verlopen</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <FiAlertTriangle className="w-4 h-4 text-gray-300" />
                            <span className="text-gray-600">Nog niet gedaan</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MaintenanceOverview;
