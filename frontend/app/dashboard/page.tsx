"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import axios from 'axios';

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Title,
    Tooltip as ChartTooltip,
    Legend as ChartLegend
} from 'chart.js';
import { Line as LineChartJS, Radar as RadarChartJS } from 'react-chartjs-2';
import { Upload, FileAudio, FileVideo, Plus, History, Brain, AlertTriangle, CheckCircle, Activity, User, Download } from 'lucide-react';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Title,
    ChartTooltip,
    ChartLegend
);

export default function DashboardPage() {
    const router = useRouter();
    const { resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [entries, setEntries] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [userName, setUserName] = useState("Patient");

    // Form State
    const [textContent, setTextContent] = useState("");
    const [audioFile, setAudioFile] = useState<File | null>(null);
    const [videoFile, setVideoFile] = useState<File | null>(null);

    useEffect(() => {
        setMounted(true);
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');
        if (!token) {
            router.push('/login');
            return;
        }
        // Clinicians should use their own dashboard
        if (role === 'clinician' || role === 'researcher') {
            router.push('/clinician');
            return;
        }
        fetchEntries();
        fetchProfile();
    }, [router]);

    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem('token');
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
            const response = await axios.get(`${API_URL}/profile/me`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data && response.data.name) {
                setUserName(response.data.name);
            }
        } catch (error) {
            // It's okay if profile doesn't exist yet
            console.log("Profile not fully set up yet.");
        }
    };

    const downloadPDF = async (entry: any) => {
        const { jsPDF } = await import('jspdf');
        // A4 = 210mm × 297mm
        const doc = new jsPDF({ unit: 'mm', format: 'a4' });
        const ar = entry.analysis_result;
        const date = new Date(entry.timestamp).toLocaleString();
        const ML = 18;   // left margin
        const MR = 192;  // right margin
        const PW = MR - ML; // printable width = 174mm
        const PAGE_H = 279; // safe page height (297 - 18mm bottom)
        let y = 0;

        // Helper: check if we need a new page
        const checkPage = (neededHeight: number) => {
            if (y + neededHeight > PAGE_H) {
                doc.addPage();
                y = 20;
            }
        };

        // ── HEADER BAND ─────────────────────────────────────────────
        doc.setFillColor(67, 56, 202); // indigo-700
        doc.rect(0, 0, 210, 44, 'F');

        // Badge strip
        doc.setFillColor(55, 48, 163); // slightly darker
        doc.rect(0, 36, 210, 8, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text('MHD-A Analysis Report', ML, 16);

        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.text(`Patient: ${userName}`, ML, 25);
        doc.text(`Date: ${date}`, ML, 31);
        doc.text(`Alert Level: ${ar?.alert_level || 'N/A'}  |  Session ID: #${entry.id}`, ML, 39);

        y = 54;

        // ── JOURNAL ENTRY ───────────────────────────────────────────
        doc.setTextColor(30, 30, 30);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('Journal Entry', ML, y);
        doc.setDrawColor(200, 200, 220);
        doc.setLineWidth(0.4);
        doc.line(ML, y + 1.5, MR, y + 1.5);
        y += 6;

        doc.setFontSize(9.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(50, 50, 50);
        const rawText = entry.text_content || 'No text content provided.';
        const textLines = doc.splitTextToSize(rawText, PW);
        // Show max 6 lines to prevent overflow on long entries
        const shownLines = textLines.slice(0, 6);
        const truncated = textLines.length > 6;
        checkPage(shownLines.length * 4.5 + 4);
        doc.text(shownLines, ML, y);
        y += shownLines.length * 4.5;
        if (truncated) {
            doc.setTextColor(140, 140, 180);
            doc.setFontSize(8);
            doc.text(`... [Entry truncated for brevity]`, ML, y);
            y += 5;
        }
        y += 6;

        // ── AI CLINICAL SUMMARY ──────────────────────────────────────
        if (ar?.summary_notes) {
            checkPage(24);
            doc.setFontSize(11);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(30, 30, 30);
            doc.text('AI Clinical Summary', ML, y);
            doc.setDrawColor(200, 200, 220);
            doc.line(ML, y + 1.5, MR, y + 1.5);
            y += 6;

            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(55, 55, 120);
            // Background highlight box
            const summaryLines = doc.splitTextToSize(ar.summary_notes, PW - 8);
            const boxH = summaryLines.length * 4.5 + 6;
            checkPage(boxH + 4);
            doc.setFillColor(240, 240, 255);
            doc.roundedRect(ML, y, PW, boxH, 2, 2, 'F');
            doc.text(summaryLines, ML + 4, y + 5);
            y += boxH + 6;
        }

        // ── CLINICAL RISK SCORES ─────────────────────────────────────
        checkPage(60);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(30, 30, 30);
        doc.text('Clinical Risk Scores', ML, y);
        doc.setDrawColor(200, 200, 220);
        doc.line(ML, y + 1.5, MR, y + 1.5);
        y += 8;

        const scores: [string, number | undefined][] = [
            ['Depression', ar?.depression_score],
            ['Anxiety',    ar?.anxiety_score],
            ['Stress',     ar?.stress_score],
            ['Bipolar',    ar?.bipolar_score],
            ['Trauma',     ar?.trauma_score],
        ];
        const BAR_X = ML + 38;
        const BAR_W = PW - 40;

        scores.forEach(([label, val]) => {
            checkPage(10);
            const pct = val != null ? `${(val as number).toFixed(1)}%` : 'N/A';
            const numVal = val != null ? Math.min(val as number, 100) : 0;

            doc.setFontSize(9);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(60, 60, 60);
            doc.text(`${label}`, ML, y);

            doc.setFont('helvetica', 'normal');
            doc.setTextColor(90, 90, 90);
            doc.text(pct, ML + 28, y);

            // Track bar background
            doc.setFillColor(230, 230, 240);
            doc.roundedRect(BAR_X, y - 3.5, BAR_W, 4, 1, 1, 'F');

            // Colour fill
            const barColor: [number, number, number] =
                numVal > 60 ? [220, 38, 38] :
                numVal > 35 ? [234, 179, 8]  : [34, 197, 94];
            doc.setFillColor(...barColor);
            const fillW = (numVal / 100) * BAR_W;
            if (fillW > 0) doc.roundedRect(BAR_X, y - 3.5, fillW, 4, 1, 1, 'F');

            // Score label at end of bar
            doc.setFontSize(7.5);
            doc.setTextColor(...barColor);
            doc.text(pct, BAR_X + BAR_W + 2, y);

            y += 9;
        });
        y += 4;

        // ── DISCLAIMER + FOOTER LINE ─────────────────────────────────
        // Always pin footer to page bottom
        const footerY = 286;
        doc.setDrawColor(200, 200, 220);
        doc.setLineWidth(0.3);
        doc.line(ML, footerY - 4, MR, footerY - 4);
        doc.setFontSize(7.5);
        doc.setTextColor(150, 150, 160);
        doc.setFont('helvetica', 'italic');
        doc.text(
            'MHD-A | Multimodal Mental Health Analysis Platform | This report is NOT a substitute for professional medical advice.',
            ML, footerY
        );
        doc.setFont('helvetica', 'normal');
        doc.text(`Generated: ${new Date().toUTCString()}`, MR, footerY, { align: 'right' });

        doc.save(`MHD-A_Report_${entry.id}_${Date.now()}.pdf`);
    };

    const fetchEntries = async () => {
        try {
            const token = localStorage.getItem('token');
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
            const response = await axios.get(`${API_URL}/journal/entries`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setEntries(response.data);
        } catch (error: any) {
            console.error("Failed to fetch entries", error);
            if (error.response && error.response.status === 401) {
                // Token expired or invalid
                localStorage.removeItem('token');
                router.push('/login');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setUploading(true);

        try {
            const token = localStorage.getItem('token');
            const formData = new FormData();
            if (textContent) formData.append('text_content', textContent);
            if (audioFile) formData.append('audio_file', audioFile);
            if (videoFile) formData.append('video_file', videoFile);

            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
            await axios.post(`${API_URL}/journal/entry`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            // Reset form and reload
            setTextContent("");
            setAudioFile(null);
            setVideoFile(null);
            fetchEntries();

        } catch (error) {
            console.error("Upload failed", error);
            alert("Failed to submit entry.");
        } finally {
            setUploading(false);
        }
    };

    // Prepare Chart Data
    const chartData = {
        labels: entries.slice().reverse().map(e => new Date(e.timestamp).toLocaleDateString()),
        datasets: [
            {
                label: 'Depression Risk',
                data: entries.slice().reverse().map(e => e.analysis_result?.depression_score || 0),
                borderColor: 'rgb(239, 68, 68)', // Red
                backgroundColor: 'rgba(239, 68, 68, 0.5)',
            },
            {
                label: 'Anxiety Risk',
                data: entries.slice().reverse().map(e => e.analysis_result?.anxiety_score || 0),
                borderColor: 'rgb(245, 158, 11)', // Orange
                backgroundColor: 'rgba(245, 158, 11, 0.5)',
            },
            {
                label: 'Stress Level',
                data: entries.slice().reverse().map(e => e.analysis_result?.stress_score || 0),
                borderColor: 'rgb(59, 130, 246)', // Blue
                backgroundColor: 'rgba(59, 130, 246, 0.5)',
            },
        ],
    };

    const isDark = mounted && resolvedTheme === 'dark';
    const textColor = isDark ? '#e5e7eb' : '#6b7280'; // gray-200 or gray-500
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: { 
                position: 'top' as const,
                labels: { color: textColor }
            },
            title: { 
                display: true, 
                text: 'Mental Health Trends Over Time',
                color: textColor 
            },
        },
        scales: {
            x: {
                ticks: { color: textColor },
                grid: { color: gridColor }
            },
            y: { 
                min: 0, 
                max: 100,
                ticks: { color: textColor },
                grid: { color: gridColor }
            },
        },
        maintainAspectRatio: false
    };

    const averageEmotions = (entriesList: any[], modality: string) => {
        const labels = ['joy', 'sadness', 'anger', 'fear', 'neutral'];
        const totals = { joy: 0, sadness: 0, anger: 0, fear: 0, neutral: 0 };
        let count = 0;
        entriesList.forEach(e => {
            const emps = e.analysis_result?.[modality];
            if (emps && Object.keys(emps).length > 0) {
                count++;
                labels.forEach(l => {
                    totals[l as keyof typeof totals] += (emps[l] || 0) * 100;
                });
            }
        });
        if (count === 0) return [0, 0, 0, 0, 0];
        return labels.map(l => totals[l as keyof typeof totals] / count);
    };

    const recentEntries = entries.slice(0, 7);
    const radarData = {
        labels: ['Joy', 'Sadness', 'Anger', 'Fear', 'Neutral'],
        datasets: [
            {
                label: 'Text',
                data: averageEmotions(recentEntries, 'text_emotions'),
                backgroundColor: 'rgba(99, 102, 241, 0.4)',
                borderColor: 'rgb(99, 102, 241)',
                borderWidth: 2,
            },
            {
                label: 'Audio',
                data: averageEmotions(recentEntries, 'audio_emotions'),
                backgroundColor: 'rgba(244, 63, 94, 0.4)',
                borderColor: 'rgb(244, 63, 94)',
                borderWidth: 2,
            },
            {
                label: 'Video',
                data: averageEmotions(recentEntries, 'video_emotions'),
                backgroundColor: 'rgba(34, 197, 94, 0.4)',
                borderColor: 'rgb(34, 197, 94)',
                borderWidth: 2,
            }
        ]
    };

    const radarOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top' as const,
                labels: { color: textColor }
            },
        },
        scales: {
            r: {
                angleLines: { color: gridColor },
                grid: { color: gridColor },
                pointLabels: { color: textColor, font: { size: 12 } },
                ticks: { display: false, min: 0, max: 100, stepSize: 20 }
            }
        }
    };

    const getAlertColor = (level: string) => {
        switch (level) {
            case 'Critical': return 'text-red-600 bg-red-50 border-red-200';
            case 'Warning': return 'text-orange-600 bg-orange-50 border-orange-200';
            default: return 'text-green-600 bg-green-50 border-green-200';
        }
    };

    if (loading) return (
        <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 gap-4">
            <div className="h-12 w-12 rounded-full border-4 border-indigo-200 dark:border-indigo-900 border-t-indigo-600 dark:border-t-indigo-400 animate-spin"></div>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Loading your dashboard...</p>
        </div>
    );

    return (
        <div className="min-h-[calc(100vh-64px)] bg-gray-50 dark:bg-transparent text-gray-900 dark:text-white py-8 px-4 sm:px-6 lg:px-8 font-sans transition-colors duration-300">
            <div className="max-w-7xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm dark:shadow-md border border-gray-200 dark:border-gray-700 transition-colors">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                            Welcome back, {userName}!
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Here is your mental health overview.</p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <button
                            onClick={() => router.push('/phq9')}
                            className="flex items-center px-5 py-2.5 bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-700 rounded-xl hover:bg-indigo-50 dark:hover:bg-gray-600 transition-all shadow-sm font-medium cursor-pointer"
                        >
                            <Brain className="h-4 w-4 mr-2" /> PHQ-9 Screen
                        </button>
                        <button
                            onClick={() => router.push('/live')}
                            className="flex items-center px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-indigo-500/30 transform hover:-translate-y-0.5 font-medium cursor-pointer"
                        >
                            <ActivityIcon /> <span className="ml-2">Live Analysis</span>
                        </button>
                    </div>
                </div>

                {/* Visualizations Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                    {/* Trend Chart */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm dark:shadow-md border border-gray-200 dark:border-gray-700 transition-colors">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                                <ActivityIcon /> <span className="ml-2">Risk Trends</span>
                            </h2>
                            <span className="text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full">Last 7 Entries</span>
                        </div>
                        <div className="h-64 sm:h-80 w-full relative">
                            {entries.length > 0 ? (
                                <LineChartJS options={{ ...chartOptions, scales: { y: { min: 0, max: 100, grid: { color: 'rgba(255, 255, 255, 0.1)' }, ticks: { color: '#9ca3af' } }, x: { grid: { color: 'rgba(255, 255, 255, 0.1)' }, ticks: { color: '#9ca3af' } } }, plugins: { ...chartOptions.plugins, legend: { labels: { color: '#e5e7eb' } }, title: { ...chartOptions.plugins.title, color: '#e5e7eb' } } }} data={chartData} />
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-gray-500 border-2 border-dashed border-gray-700 rounded-xl">
                                    <Activity className="h-10 w-10 mb-2 opacity-20" />
                                    No data available yet. Submit your first entry!
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Radar Chart */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm dark:shadow-md border border-gray-200 dark:border-gray-700 transition-colors">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                                <Brain className="h-5 w-5 mr-2 text-indigo-500 dark:text-indigo-400" /> Emotion Modalities
                            </h2>
                            <span className="text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full">Last 7 Entries</span>
                        </div>
                        <div className="h-64 sm:h-80 w-full relative flex justify-center">
                            {entries.length > 0 ? (
                                <RadarChartJS data={radarData} options={radarOptions} />
                            ) : (
                                <div className="h-full w-full flex flex-col items-center justify-center text-gray-500 border-2 border-dashed border-gray-700 rounded-xl">
                                    <Brain className="h-10 w-10 mb-2 opacity-20" />
                                    No data available yet.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* New Entry Form */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm dark:shadow-md border border-gray-200 dark:border-gray-700 transition-colors mt-8">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                        <Plus className="h-5 w-5 mr-2 text-indigo-500" /> New Journal Entry
                    </h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="group">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 ml-1">How are you feeling?</label>
                            <textarea
                                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:bg-white dark:focus:bg-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none p-4 h-32 transition-all resize-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                placeholder="I'm feeling..."
                                value={textContent}
                                onChange={e => setTextContent(e.target.value)}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className={`border-2 border-dashed rounded-xl p-4 text-center transition-all relative cursor-pointer group ${audioFile ? 'border-indigo-500 bg-indigo-500/10' : 'border-gray-600 hover:border-indigo-500/50 hover:bg-gray-700'}`}>
                                <input
                                    type="file"
                                    accept="audio/*"
                                    onChange={e => setAudioFile(e.target.files?.[0] || null)}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                />
                                <div className="flex flex-col items-center pointer-events-none">
                                    <div className={`p-2 rounded-full mb-2 ${audioFile ? 'bg-indigo-500/20' : 'bg-gray-700 group-hover:bg-gray-600'}`}>
                                        <FileAudio className={`h-6 w-6 ${audioFile ? 'text-indigo-400' : 'text-gray-400'}`} />
                                    </div>
                                    <span className={`text-xs font-medium truncate w-full ${audioFile ? 'text-indigo-400' : 'text-gray-400'}`}>
                                        {audioFile ? audioFile.name : "Upload Audio"}
                                    </span>
                                </div>
                            </div>

                            <div className={`border-2 border-dashed rounded-xl p-4 text-center transition-all relative cursor-pointer group ${videoFile ? 'border-rose-500 bg-rose-500/10' : 'border-gray-600 hover:border-rose-500/50 hover:bg-gray-700'}`}>
                                <input
                                    type="file"
                                    accept="video/*"
                                    onChange={e => setVideoFile(e.target.files?.[0] || null)}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                />
                                <div className="flex flex-col items-center pointer-events-none">
                                    <div className={`p-2 rounded-full mb-2 ${videoFile ? 'bg-rose-500/20' : 'bg-gray-700 group-hover:bg-gray-600'}`}>
                                        <FileVideo className={`h-6 w-6 ${videoFile ? 'text-rose-400' : 'text-gray-400'}`} />
                                    </div>
                                    <span className={`text-xs font-medium truncate w-full ${videoFile ? 'text-rose-400' : 'text-gray-400'}`}>
                                        {videoFile ? videoFile.name : "Upload Video"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={uploading}
                            className="w-full bg-indigo-600 text-white py-3 px-4 rounded-xl hover:bg-indigo-700 transition-all font-bold disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center shadow-lg hover:shadow-indigo-500/30 translate-y-0 hover:-translate-y-0.5"
                        >
                            {uploading ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                                    Analyzing...
                                </>
                            ) : "Submit & Analyze"}
                        </button>
                    </form>
                </div>

                {/* History List */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm dark:shadow-md border border-gray-200 dark:border-gray-700 transition-colors">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                        <History className="h-5 w-5 mr-2 text-gray-500 dark:text-gray-400" /> Recent Analysis History
                    </h2>
                    <div className="space-y-4">
                        {entries.map((entry) => (
                            <div key={entry.id} className="group border border-gray-200 dark:border-gray-700 rounded-2xl p-5 hover:border-gray-300 dark:hover:border-gray-600 transition-all bg-gray-50 dark:bg-gray-800">
                                <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
                                    <div>
                                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 px-2 py-1 rounded-md">
                                            {new Date(entry.timestamp).toLocaleString()}
                                        </span>
                                        <p className="font-medium text-gray-700 dark:text-gray-200 mt-2 line-clamp-2 leading-relaxed">
                                            {entry.text_content || <span className="italic text-gray-400 dark:text-gray-500">No text content</span>}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        {entry.analysis_result && (
                                            <span className={`px-4 py-1.5 rounded-full text-xs font-bold border shadow-sm ${getAlertColor(entry.analysis_result.alert_level)}`}>
                                                {entry.analysis_result.alert_level}
                                            </span>
                                        )}
                                        <button
                                            onClick={() => downloadPDF(entry)}
                                            title="Download PDF Report"
                                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 hover:text-indigo-700 dark:hover:text-indigo-400 border border-gray-200 dark:border-gray-600 transition-all cursor-pointer"
                                        >
                                            <Download className="h-3.5 w-3.5" /> PDF
                                        </button>
                                    </div>
                                </div>

                                {entry.analysis_result && (
                                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-4">

                                        {/* AI Clinical Explanation */}
                                        {entry.analysis_result.summary_notes && (
                                            <div className="flex items-start gap-3 p-3 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800">
                                                <Brain className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                                                <p className="text-xs text-indigo-800 dark:text-indigo-300 leading-relaxed">
                                                    <span className="font-bold uppercase tracking-wide mr-1">AI Summary:</span>
                                                    {entry.analysis_result.summary_notes}
                                                </p>
                                            </div>
                                        )}

                                        {/* Model Confidence Indicators */}
                                        <div className="flex flex-wrap gap-2 items-center">
                                            <span className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500 mr-1">Sources:</span>
                                            {[
                                                { label: 'Text', icon: '📝', hasData: entry.analysis_result.text_emotions && Object.keys(entry.analysis_result.text_emotions).length > 0 },
                                                { label: 'Audio', icon: '🎤', hasData: entry.analysis_result.audio_emotions && Object.keys(entry.analysis_result.audio_emotions).length > 0 },
                                                { label: 'Video', icon: '🎥', hasData: entry.analysis_result.video_emotions && Object.keys(entry.analysis_result.video_emotions).length > 0 },
                                            ].map(({ label, icon, hasData }) => (
                                                <span key={label} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                                                    hasData
                                                        ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800'
                                                        : 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 border-gray-200 dark:border-gray-700 line-through'
                                                }`}>
                                                    {icon} {label} {hasData ? '✓' : '–'}
                                                </span>
                                            ))}
                                        </div>

                                        {/* Clinical Risk Scores */}
                                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                                            {[
                                                { label: 'Depression', val: entry.analysis_result.depression_score, color: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-900/50' },
                                                { label: 'Anxiety', val: entry.analysis_result.anxiety_score, color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 border border-orange-200 dark:border-orange-900/50' },
                                                { label: 'Stress', val: entry.analysis_result.stress_score, color: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-900/50' },
                                                { label: 'Bipolar', val: entry.analysis_result.bipolar_score, color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-900/50' },
                                                { label: 'Trauma', val: entry.analysis_result.trauma_score, color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-900/50' },
                                            ].map((stat, i) => (
                                                <div key={i} className={`p-3 rounded-xl ${stat.color}`}>
                                                    <span className="block text-[10px] uppercase tracking-wide opacity-70 mb-1">{stat.label}</span>
                                                    <div className="flex items-end gap-1">
                                                        <span className="text-lg font-bold">{stat.val?.toFixed(1)}</span>
                                                        <span className="text-xs mb-1 opacity-70">%</span>
                                                    </div>
                                                    <div className="w-full bg-gray-300/50 dark:bg-black/30 h-1 mt-2 rounded-full overflow-hidden">
                                                        <div className="h-full bg-current opacity-70" style={{ width: `${stat.val}%` }}></div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Modality Specific Analysis */}
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                                            {/* Text Analysis */}
                                            {entry.analysis_result.text_emotions && Object.keys(entry.analysis_result.text_emotions).length > 0 && (
                                                <div className="bg-gray-100 dark:bg-gray-700/30 p-3 rounded-xl border border-gray-200 dark:border-gray-700 transition-colors">
                                                    <div className="flex items-center mb-2 text-gray-700 dark:text-gray-300">
                                                        <Brain className="h-4 w-4 mr-2 text-indigo-500 dark:text-indigo-400" />
                                                        <span className="text-xs font-bold uppercase tracking-wide">Text Analysis</span>
                                                    </div>
                                                    <div className="space-y-1">
                                                        {Object.entries(entry.analysis_result.text_emotions).slice(0, 3).map(([emotion, score]: [string, any]) => (
                                                            <div key={emotion} className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                                                                <span className="capitalize">{emotion}</span>
                                                                <span>{(score * 100).toFixed(0)}%</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Audio Analysis */}
                                            {entry.analysis_result.audio_emotions && Object.keys(entry.analysis_result.audio_emotions).length > 0 && (
                                                <div className="bg-gray-100 dark:bg-gray-700/30 p-3 rounded-xl border border-gray-200 dark:border-gray-700 transition-colors">
                                                    <div className="flex items-center mb-2 text-gray-700 dark:text-gray-300">
                                                        <FileAudio className="h-4 w-4 mr-2 text-rose-500 dark:text-rose-400" />
                                                        <span className="text-xs font-bold uppercase tracking-wide">Audio Analysis</span>
                                                    </div>
                                                    <div className="space-y-1">
                                                        {Object.entries(entry.analysis_result.audio_emotions)
                                                            .sort(([, a], [, b]) => (b as number) - (a as number))
                                                            .slice(0, 3)
                                                            .map(([emotion, score]: [string, any]) => (
                                                                <div key={emotion} className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                                                                    <span className="capitalize">{emotion}</span>
                                                                    <span>{(score * 100).toFixed(0)}%</span>
                                                                </div>
                                                            ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Video Analysis */}
                                            {entry.analysis_result.video_emotions && Object.keys(entry.analysis_result.video_emotions).length > 0 && (
                                                <div className="bg-gray-100 dark:bg-gray-700/30 p-3 rounded-xl border border-gray-200 dark:border-gray-700 transition-colors">
                                                    <div className="flex items-center mb-2 text-gray-700 dark:text-gray-300">
                                                        <FileVideo className="h-4 w-4 mr-2 text-green-500 dark:text-green-400" />
                                                        <span className="text-xs font-bold uppercase tracking-wide">Video Analysis</span>
                                                    </div>
                                                    <div className="space-y-1">
                                                        {Object.entries(entry.analysis_result.video_emotions)
                                                            .sort(([, a], [, b]) => (b as number) - (a as number))
                                                            .slice(0, 3)
                                                            .map(([emotion, score]: [string, any]) => (
                                                                <div key={emotion} className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                                                                    <span className="capitalize">{emotion}</span>
                                                                    <span>{(score * 100).toFixed(0)}%</span>
                                                                </div>
                                                            ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                        {entries.length === 0 && (
                            <div className="text-center py-12 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700">
                                <Brain className="h-12 w-12 mx-auto text-gray-400 dark:text-gray-600 mb-3" />
                                <p className="text-gray-600 dark:text-gray-400 font-medium">No history found.</p>
                                <p className="text-gray-500 text-sm mt-1">Submit your first journal entry above.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function ActivityIcon() {
    return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-activity text-indigo-600"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
}
