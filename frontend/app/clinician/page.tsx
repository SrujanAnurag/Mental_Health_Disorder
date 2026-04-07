"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import {
    Users, Brain, AlertTriangle, CheckCircle, Activity,
    TrendingUp, TrendingDown, Minus, Search, RefreshCw,
    User, Clock, ChevronDown, ChevronUp, Stethoscope
} from 'lucide-react';

interface PatientSummary {
    id: number;
    email: string;
    name: string;
    last_active: string;
    alert_level: string;
    risk_scores: {
        depression: number;
        anxiety: number;
        stress: number;
        trauma: number;
    };
    profile: {
        age?: number;
        sleep_hours?: number;
        exercise_frequency?: string;
        medical_conditions?: string;
        medications?: string;
    };
}

function AlertBadge({ level }: { level: string }) {
    const styles: Record<string, string> = {
        Critical: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800',
        Warning:  'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800',
        Normal:   'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800',
    };
    const icons: Record<string, React.ReactNode> = {
        Critical: <AlertTriangle className="h-3 w-3" />,
        Warning:  <Activity className="h-3 w-3" />,
        Normal:   <CheckCircle className="h-3 w-3" />,
    };
    const style = styles[level] || styles.Normal;
    return (
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${style}`}>
            {icons[level] || icons.Normal} {level}
        </span>
    );
}

function RiskBar({ label, value, color }: { label: string; value: number; color: string }) {
    return (
        <div>
            <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-500 dark:text-gray-400">{label}</span>
                <span className="font-semibold text-gray-700 dark:text-gray-300">{value?.toFixed(0) ?? 0}%</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                <div className={`h-1.5 rounded-full transition-all duration-500 ${color}`}
                    style={{ width: `${Math.min(value || 0, 100)}%` }} />
            </div>
        </div>
    );
}

export default function ClinicianDashboard() {
    const router = useRouter();
    const [patients, setPatients] = useState<PatientSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<'all' | 'Critical' | 'Warning' | 'Normal'>('all');
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const [clinicianName, setClinicianName] = useState('Clinician');

    useEffect(() => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');
        if (!token) { router.push('/login'); return; }
        // Redirect patients away from this page
        if (role && role !== 'clinician' && role !== 'researcher') {
            router.push('/dashboard');
            return;
        }
        fetchPatients();
        fetchProfile();
    }, [router]);

    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem('token');
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
            const res = await axios.get(`${API_URL}/profile/me`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.data?.name) setClinicianName(res.data.name);
        } catch { /* profile not set */ }
    };

    const fetchPatients = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
            const res = await axios.get(`${API_URL}/clinician/patients`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPatients(res.data);
        } catch (err: any) {
            if (err.response?.status === 403) {
                router.push('/dashboard'); // Not a clinician
            }
        } finally {
            setLoading(false);
        }
    };

    const filtered = patients.filter(p => {
        const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.email.toLowerCase().includes(search.toLowerCase());
        const matchFilter = filter === 'all' || p.alert_level === filter;
        return matchSearch && matchFilter;
    });

    const stats = {
        total: patients.length,
        critical: patients.filter(p => p.alert_level === 'Critical').length,
        warning: patients.filter(p => p.alert_level === 'Warning').length,
        normal: patients.filter(p => p.alert_level === 'Normal').length,
    };

    return (
        <div className="min-h-[calc(100vh-64px)] bg-gray-50 dark:bg-gray-950 transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <Stethoscope className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                                Clinician Dashboard
                            </h1>
                        </div>
                        <p className="text-gray-500 dark:text-gray-400">
                            Welcome, Dr. {clinicianName} — monitoring {stats.total} patient{stats.total !== 1 ? 's' : ''}
                        </p>
                    </div>
                    <button onClick={fetchPatients}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-colors cursor-pointer shadow-sm">
                        <RefreshCw className="h-4 w-4" /> Refresh
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                        { label: 'Total Patients', value: stats.total, icon: <Users className="h-5 w-5" />, color: 'indigo', onClick: () => setFilter('all') },
                        { label: 'Critical', value: stats.critical, icon: <AlertTriangle className="h-5 w-5" />, color: 'red', onClick: () => setFilter('Critical') },
                        { label: 'Warning', value: stats.warning, icon: <Activity className="h-5 w-5" />, color: 'yellow', onClick: () => setFilter('Warning') },
                        { label: 'Normal', value: stats.normal, icon: <CheckCircle className="h-5 w-5" />, color: 'green', onClick: () => setFilter('Normal') },
                    ].map(({ label, value, icon, color, onClick }) => (
                        <button key={label} onClick={onClick}
                            className={`bg-white dark:bg-gray-800 rounded-2xl p-5 border text-left cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5 ${
                                filter === label || (filter === 'all' && label === 'Total Patients')
                                    ? 'border-indigo-400 dark:border-indigo-600 ring-2 ring-indigo-200 dark:ring-indigo-900'
                                    : 'border-gray-200 dark:border-gray-700'
                            }`}>
                            <div className={`text-${color}-600 dark:text-${color}-400 mb-3`}>{icon}</div>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
                        </button>
                    ))}
                </div>

                {/* Search & Filter */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search patients by name or email..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                </div>

                {/* Patient List */}
                <div className="space-y-3">
                    {loading ? (
                        // Skeleton loader — matches real card shape
                        <div className="space-y-3">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 animate-pulse">
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            {/* Avatar skeleton */}
                                            <div className="h-11 w-11 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0" />
                                            <div className="space-y-2">
                                                {/* Name skeleton */}
                                                <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded-md" />
                                                {/* Email skeleton */}
                                                <div className="h-3 w-48 bg-gray-100 dark:bg-gray-600 rounded-md" />
                                                {/* Last active skeleton */}
                                                <div className="h-3 w-40 bg-gray-100 dark:bg-gray-600 rounded-md" />
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 shrink-0">
                                            {/* Badge skeleton */}
                                            <div className="h-6 w-20 bg-gray-200 dark:bg-gray-700 rounded-full" />
                                            {/* Score skeletons */}
                                            <div className="hidden md:flex gap-3">
                                                <div className="h-4 w-24 bg-gray-100 dark:bg-gray-600 rounded-md" />
                                                <div className="h-4 w-20 bg-gray-100 dark:bg-gray-600 rounded-md" />
                                            </div>
                                            {/* Details button skeleton */}
                                            <div className="h-7 w-20 bg-gray-100 dark:bg-gray-700 rounded-xl" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="text-center py-16 text-gray-400 dark:text-gray-600">
                            <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
                            <p className="font-medium">No patients found</p>
                            <p className="text-sm mt-1">Try adjusting your search or filter</p>
                        </div>
                    ) : (
                        filtered.map(patient => (
                            <div key={patient.id}
                                className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden transition-all hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-sm">

                                {/* Patient Row */}
                                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="h-11 w-11 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shrink-0">
                                            {patient.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900 dark:text-white">{patient.name}</p>
                                            <p className="text-xs text-gray-400 dark:text-gray-500">{patient.email}</p>
                                            <div className="flex items-center gap-1 mt-1 text-xs text-gray-400 dark:text-gray-500">
                                                <Clock className="h-3 w-3" />
                                                Last active: {patient.last_active ? new Date(patient.last_active).toLocaleDateString() : 'Never'}
                                                {patient.profile?.age && <span className="ml-2">· Age {patient.profile.age}</span>}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 flex-wrap">
                                        <AlertBadge level={patient.alert_level || 'Normal'} />
                                        {/* Mini risk bars */}
                                        <div className="hidden md:flex items-center gap-3">
                                            <span className="text-xs text-gray-400">Depression: <strong className="text-gray-700 dark:text-gray-300">{patient.risk_scores?.depression?.toFixed(0) ?? 0}%</strong></span>
                                            <span className="text-xs text-gray-400">Anxiety: <strong className="text-gray-700 dark:text-gray-300">{patient.risk_scores?.anxiety?.toFixed(0) ?? 0}%</strong></span>
                                            <span className="text-xs text-gray-400">Stress: <strong className="text-gray-700 dark:text-gray-300">{patient.risk_scores?.stress?.toFixed(0) ?? 0}%</strong></span>
                                        </div>
                                        <button
                                            onClick={() => setExpandedId(expandedId === patient.id ? null : patient.id)}
                                            className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-700 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors cursor-pointer">
                                            {expandedId === patient.id ? <><ChevronUp className="h-3.5 w-3.5" /> Hide</> : <><ChevronDown className="h-3.5 w-3.5" /> Details</>}
                                        </button>
                                    </div>
                                </div>

                                {/* Expanded Detail Panel */}
                                {expandedId === patient.id && (
                                    <div className="border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60 px-5 py-5 grid grid-cols-1 md:grid-cols-2 gap-6">

                                        {/* Risk Scores */}
                                        <div>
                                            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-3">Clinical Risk Scores</h4>
                                            <div className="space-y-3">
                                                <RiskBar label="Depression" value={patient.risk_scores?.depression} color="bg-red-500" />
                                                <RiskBar label="Anxiety" value={patient.risk_scores?.anxiety} color="bg-orange-500" />
                                                <RiskBar label="Stress" value={patient.risk_scores?.stress} color="bg-yellow-500" />
                                                <RiskBar label="Trauma" value={patient.risk_scores?.trauma} color="bg-purple-500" />
                                            </div>
                                        </div>

                                        {/* Lifestyle & Medical */}
                                        <div>
                                            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-3">Patient Profile</h4>
                                            <div className="space-y-2 text-sm">
                                                {[
                                                    ['Sleep', patient.profile?.sleep_hours ? `${patient.profile.sleep_hours} hrs/night` : 'Not recorded'],
                                                    ['Exercise', patient.profile?.exercise_frequency || 'Not recorded'],
                                                    ['Conditions', patient.profile?.medical_conditions || 'None reported'],
                                                    ['Medications', patient.profile?.medications || 'None reported'],
                                                ].map(([key, val]) => (
                                                    <div key={key} className="flex justify-between">
                                                        <span className="text-gray-500 dark:text-gray-400">{key}</span>
                                                        <span className="font-medium text-gray-700 dark:text-gray-300 text-right max-w-[60%]">{val}</span>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Risk Flags */}
                                            <div className="mt-4 flex flex-wrap gap-2">
                                                {(patient.risk_scores?.depression ?? 0) > 60 && (
                                                    <span className="text-[10px] px-2 py-1 rounded-full bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 font-semibold border border-red-200 dark:border-red-800">High Depression Risk</span>
                                                )}
                                                {(patient.risk_scores?.anxiety ?? 0) > 50 && (
                                                    <span className="text-[10px] px-2 py-1 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 font-semibold border border-orange-200 dark:border-orange-800">High Anxiety</span>
                                                )}
                                                {patient.profile?.sleep_hours && patient.profile.sleep_hours < 6 && (
                                                    <span className="text-[10px] px-2 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-semibold border border-blue-200 dark:border-blue-800">Sleep Deprived</span>
                                                )}
                                                {patient.profile?.exercise_frequency?.toLowerCase().includes('never') && (
                                                    <span className="text-[10px] px-2 py-1 rounded-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 font-semibold border border-yellow-200 dark:border-yellow-800">Sedentary</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>

                <p className="text-center text-xs text-gray-400 dark:text-gray-600 pb-4">
                    MHD-A Clinician Portal · Data updates in real-time · For clinical use only
                </p>
            </div>
        </div>
    );
}
