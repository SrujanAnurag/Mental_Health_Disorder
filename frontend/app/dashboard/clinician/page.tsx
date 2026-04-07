"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Users, AlertTriangle, CheckCircle, Search, Activity, X } from 'lucide-react';

interface PatientSummary {
    id: number;
    email: string;
    name: string;
    last_active: string;
    risk_scores: {
        depression: number;
        anxiety: number;
        stress: number;
        trauma: number;
    };
    alert_level: 'Normal' | 'Warning' | 'Critical';
    profile: {
        age: number | null;
        height: number | null;
        weight: number | null;
        medical_conditions: string | null;
        medications: string | null;
        sleep_hours: number | null;
        exercise_frequency: string | null;
        substance_use: string | null;
        diet: string | null;
    };
}

export default function ClinicianDashboard() {
    const router = useRouter();
    const [patients, setPatients] = useState<PatientSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedPatient, setSelectedPatient] = useState<PatientSummary | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }
        fetchPatients(token);
    }, [router]);

    const fetchPatients = async (token: string) => {
        try {
            const response = await axios.get('http://127.0.0.1:8000/clinician/patients', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPatients(response.data);
        } catch (err: any) {
            console.error("Failed to fetch patients", err);
            if (err.response?.status === 403) {
                setError("Access Denied. Clinician privileges required.");
            } else {
                setError("Failed to load patient data.");
            }
        } finally {
            setLoading(false);
        }
    };

    const getRiskColor = (score: number) => {
        if (score > 80) return "text-red-600 font-bold";
        if (score > 50) return "text-orange-600 font-medium";
        return "text-gray-600";
    };

    const getCardBorder = (level: string) => {
        switch (level) {
            case 'Critical': return 'border-red-400 ring-2 ring-red-100 dark:ring-red-900/30';
            case 'Warning': return 'border-orange-300';
            default: return 'border-gray-200 dark:border-gray-700';
        }
    };

    const filteredPatients = patients.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        p.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading Clinician Portal...</div>;

    if (error) return (
        <div className="min-h-screen flex flex-col items-center justify-center text-red-600">
            <AlertTriangle className="h-12 w-12 mb-4" />
            <h2 className="text-2xl font-bold">{error}</h2>
            <button onClick={() => router.push('/dashboard')} className="mt-4 text-indigo-600 underline">Return to Patient View</button>
        </div>
    );

    return (
        <div className="min-h-[calc(100vh-64px)] bg-gray-50 dark:bg-transparent transition-colors duration-300 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center">
                            <Activity className="h-8 w-8 text-indigo-600 dark:text-indigo-500 mr-3" />
                            Clinician Dashboard
                        </h1>
                        <p className="mt-1 text-gray-500 dark:text-gray-400">Monitoring {patients.length} active patients</p>
                    </div>
                    <div className="flex items-center space-x-4 w-full sm:w-auto">
                        <div className="relative w-full sm:w-64">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500" />
                            <input
                                type="text"
                                placeholder="Search patients..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
                            />
                        </div>
                        <button
                            onClick={() => { localStorage.removeItem('token'); router.push('/login'); }}
                            className="text-sm text-gray-500 hover:text-gray-700"
                        >
                            Sign Out
                        </button>
                    </div>
                </div>

                {/* Patient Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredPatients.map((patient) => (
                        <div key={patient.id} className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm dark:shadow-md border p-6 hover:shadow-md transition-shadow ${getCardBorder(patient.alert_level)}`}>
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center">
                                    <div className="h-10 w-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-500 dark:text-gray-300 font-bold">
                                        {patient.name[0].toUpperCase()}
                                    </div>
                                    <div className="ml-3">
                                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">{patient.name}</h3>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{patient.email}</p>
                                    </div>
                                </div>
                                {patient.alert_level === 'Critical' && <AlertTriangle className="h-6 w-6 text-red-500" />}
                                {patient.alert_level === 'Warning' && <AlertTriangle className="h-6 w-6 text-orange-500" />}
                                {patient.alert_level === 'Normal' && <CheckCircle className="h-6 w-6 text-green-500" />}
                            </div>

                            <div className="space-y-3">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-gray-500 dark:text-gray-400">Depression Risk</span>
                                    <span className={getRiskColor(patient.risk_scores.depression)}>{patient.risk_scores.depression.toFixed(1)}%</span>
                                </div>
                                <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5">
                                    <div className={`h-1.5 rounded-full ${patient.risk_scores.depression > 50 ? 'bg-indigo-500' : 'bg-gray-300 dark:bg-gray-500'}`} style={{ width: `${patient.risk_scores.depression}%` }}></div>
                                </div>

                                <div className="flex justify-between items-center text-sm pt-2">
                                    <span className="text-gray-500 dark:text-gray-400">Anxiety Risk</span>
                                    <span className={getRiskColor(patient.risk_scores.anxiety)}>{patient.risk_scores.anxiety.toFixed(1)}%</span>
                                </div>
                                <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5">
                                    <div className={`h-1.5 rounded-full ${patient.risk_scores.anxiety > 50 ? 'bg-indigo-500' : 'bg-gray-300 dark:bg-gray-500'}`} style={{ width: `${patient.risk_scores.anxiety}%` }}></div>
                                </div>
                            </div>

                            <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center text-xs text-gray-500 dark:text-gray-400">
                                <span>Last Active: {new Date(patient.last_active).toLocaleDateString()}</span>
                                <button onClick={() => setSelectedPatient(patient)} className="text-indigo-600 dark:text-indigo-400 font-medium hover:text-indigo-800 dark:hover:text-indigo-300 cursor-pointer">View Full Profile →</button>
                            </div>
                        </div>
                    ))}
                    {filteredPatients.length === 0 && (
                        <div className="col-span-full py-12 text-center text-gray-500 dark:text-gray-400 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
                            No patients match your search.
                        </div>
                    )}
                </div>
            </div>

            {/* Patient Profile Modal */}
            {selectedPatient && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] transition-colors duration-300">
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900 transition-colors">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">{selectedPatient.name}'s Profile</h2>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{selectedPatient.email}</p>
                            </div>
                            <button onClick={() => setSelectedPatient(null)} className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors cursor-pointer">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        
                        <div className="p-6 overflow-y-auto flex-grow space-y-6">
                            {/* Demographics Area */}
                            <div className="bg-indigo-50/50 dark:bg-indigo-900/20 p-4 rounded-xl border border-indigo-100 dark:border-indigo-800/50 grid grid-cols-3 gap-4">
                                <div>
                                    <span className="block text-xs font-semibold text-indigo-400 dark:text-indigo-500 uppercase tracking-wider mb-1">Age</span>
                                    <span className="text-lg font-bold text-gray-900 dark:text-white">{selectedPatient.profile.age || "N/A"}</span>
                                </div>
                                <div>
                                    <span className="block text-xs font-semibold text-indigo-400 dark:text-indigo-500 uppercase tracking-wider mb-1">Height</span>
                                    <span className="text-lg font-bold text-gray-900 dark:text-white">{selectedPatient.profile.height ? `${selectedPatient.profile.height} cm` : "N/A"}</span>
                                </div>
                                <div>
                                    <span className="block text-xs font-semibold text-indigo-400 dark:text-indigo-500 uppercase tracking-wider mb-1">Weight</span>
                                    <span className="text-lg font-bold text-gray-900 dark:text-white">{selectedPatient.profile.weight ? `${selectedPatient.profile.weight} kg` : "N/A"}</span>
                                </div>
                            </div>

                            {/* Medical Conditions */}
                            <div>
                                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3 border-b border-gray-200 dark:border-gray-700 pb-2">Medical Conditions & Medications</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg border border-gray-200 dark:border-gray-600 transition-colors">
                                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 block mb-1">Existing Conditions</span>
                                        <p className="text-sm text-gray-900 dark:text-white">{selectedPatient.profile.medical_conditions || "None reported."}</p>
                                    </div>
                                    <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg border border-gray-200 dark:border-gray-600 transition-colors">
                                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 block mb-1">Current Medications</span>
                                        <p className="text-sm text-gray-900 dark:text-white">{selectedPatient.profile.medications || "None requested/reported."}</p>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Lifestyle Habits */}
                            <div>
                                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3 border-b border-gray-200 dark:border-gray-700 pb-2">Lifestyle Habits</h3>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                    <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg border border-gray-200 dark:border-gray-600 text-center transition-colors">
                                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 block mb-1">Sleep</span>
                                        <span className="text-sm text-gray-900 dark:text-white font-semibold">{selectedPatient.profile.sleep_hours ? `${selectedPatient.profile.sleep_hours} hrs/night` : "N/A"}</span>
                                    </div>
                                    <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg border border-gray-200 dark:border-gray-600 text-center transition-colors">
                                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 block mb-1">Exercise</span>
                                        <span className="text-sm text-gray-900 dark:text-white font-semibold">{selectedPatient.profile.exercise_frequency || "N/A"}</span>
                                    </div>
                                    <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg border border-gray-200 dark:border-gray-600 text-center transition-colors">
                                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 block mb-1">Diet</span>
                                        <span className="text-sm text-gray-900 dark:text-white font-semibold">{selectedPatient.profile.diet || "N/A"}</span>
                                    </div>
                                    <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg border border-gray-200 dark:border-gray-600 text-center transition-colors">
                                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 block mb-1">Substances</span>
                                        <span className="text-sm text-gray-900 dark:text-white font-semibold">{selectedPatient.profile.substance_use || "N/A"}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
