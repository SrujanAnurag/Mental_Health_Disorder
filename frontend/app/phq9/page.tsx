"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Brain, ChevronRight, AlertTriangle, CheckCircle, ArrowLeft } from 'lucide-react';
import axios from 'axios';

const PHQ9_QUESTIONS = [
    "Little interest or pleasure in doing things",
    "Feeling down, depressed, or hopeless",
    "Trouble falling or staying asleep, or sleeping too much",
    "Feeling tired or having little energy",
    "Poor appetite or overeating",
    "Feeling bad about yourself — or that you are a failure or have let yourself or your family down",
    "Trouble concentrating on things, such as reading the newspaper or watching television",
    "Moving or speaking so slowly that other people could have noticed. Or so fidgety or restless that you have been moving around a lot more than usual",
    "Thoughts that you would be better off dead, or of hurting yourself in some way"
];

const OPTIONS = [
    { label: "Not at all", value: 0 },
    { label: "Several days", value: 1 },
    { label: "More than half the days", value: 2 },
    { label: "Nearly every day", value: 3 },
];

function getSeverity(score: number): { label: string; color: string; bg: string; description: string } {
    if (score <= 4)  return { label: "None–Minimal", color: "text-green-700 dark:text-green-400", bg: "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800", description: "Your responses suggest minimal depression symptoms. Keep maintaining your wellbeing." };
    if (score <= 9)  return { label: "Mild", color: "text-yellow-700 dark:text-yellow-400", bg: "bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800", description: "Mild depression indicators present. Consider discussing these feelings with a clinician." };
    if (score <= 14) return { label: "Moderate", color: "text-orange-700 dark:text-orange-400", bg: "bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800", description: "Moderate depression detected. We recommend consulting with your linked clinician soon." };
    if (score <= 19) return { label: "Moderately Severe", color: "text-red-700 dark:text-red-400", bg: "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800", description: "Moderately severe depression. Please reach out to a healthcare professional promptly." };
    return { label: "Severe", color: "text-red-900 dark:text-red-300", bg: "bg-red-100 dark:bg-red-900/30 border-red-300 dark:border-red-700", description: "Severe depression indicators. Please seek immediate professional support." };
}

export default function PHQ9Page() {
    const router = useRouter();
    const [answers, setAnswers] = useState<(number | null)[]>(Array(9).fill(null));
    const [submitted, setSubmitted] = useState(false);
    const [totalScore, setTotalScore] = useState(0);
    const [submitting, setSubmitting] = useState(false);

    const allAnswered = answers.every(a => a !== null);
    const progress = answers.filter(a => a !== null).length;

    const handleAnswer = (qIndex: number, value: number) => {
        const updated = [...answers];
        updated[qIndex] = value;
        setAnswers(updated);
    };

    const handleSubmit = async () => {
        if (!allAnswered) return;
        setSubmitting(true);
        const score = answers.reduce((sum, val) => sum + (val ?? 0), 0);
        setTotalScore(score);

        try {
            const token = localStorage.getItem('token');
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
            await axios.post(`${API_URL}/phq9/submit`, {
                q1: answers[0], q2: answers[1], q3: answers[2],
                q4: answers[3], q5: answers[4], q6: answers[5],
                q7: answers[6], q8: answers[7], q9: answers[8],
                total_score: score,
                severity: getSeverity(score).label
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (e) {
            // Still show result even if save fails
            console.warn("Could not save PHQ-9 to backend:", e);
        }

        setSubmitted(true);
        setSubmitting(false);
    };

    const severity = getSeverity(totalScore);

    if (submitted) {
        return (
            <div className="min-h-[calc(100vh-64px)] bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950 flex items-center justify-center p-6">
                <div className="max-w-lg w-full bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700 p-8 text-center space-y-6">
                    <div className="h-16 w-16 mx-auto rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                        <Brain className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">PHQ-9 Complete</h2>
                        <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">Patient Health Questionnaire Result</p>
                    </div>

                    <div className={`rounded-2xl border p-6 ${severity.bg}`}>
                        <p className="text-4xl font-black mb-1 text-gray-900 dark:text-white">{totalScore} <span className="text-base font-normal text-gray-500">/ 27</span></p>
                        <p className={`text-xl font-bold ${severity.color}`}>{severity.label} Depression</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-3 leading-relaxed">{severity.description}</p>
                    </div>

                    {/* PHQ-9 severity scale */}
                    <div className="text-left space-y-1.5 text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                        <p className="font-semibold text-gray-700 dark:text-gray-300 mb-2 text-sm">PHQ-9 Scoring Reference:</p>
                        {[["0–4", "None–Minimal"], ["5–9", "Mild"], ["10–14", "Moderate"], ["15–19", "Moderately Severe"], ["20–27", "Severe"]].map(([range, label]) => (
                            <div key={range} className="flex justify-between"><span className="font-mono">{range}</span><span>{label}</span></div>
                        ))}
                    </div>

                    <div className="flex gap-3">
                        <button onClick={() => router.push('/dashboard')} className="flex-1 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors cursor-pointer">
                            Back to Dashboard
                        </button>
                        <button onClick={() => { setSubmitted(false); setAnswers(Array(9).fill(null)); }} className="flex-1 px-4 py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-xl transition-colors cursor-pointer">
                            Retake
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-[calc(100vh-64px)] bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950 py-10 px-4">
            <div className="max-w-2xl mx-auto space-y-6">
                {/* Header */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                    <button onClick={() => router.push('/dashboard')} className="flex items-center text-sm text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 mb-4 transition-colors cursor-pointer">
                        <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
                    </button>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="h-10 w-10 bg-indigo-100 dark:bg-indigo-900/40 rounded-xl flex items-center justify-center">
                            <Brain className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-900 dark:text-white">PHQ-9 Depression Screening</h1>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Clinically validated · 9 questions · ~2 minutes</p>
                        </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Over the <strong>last 2 weeks</strong>, how often have you been bothered by any of the following problems?
                    </p>
                    {/* Progress bar */}
                    <div className="mt-4">
                        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                            <span>{progress} of 9 answered</span>
                            <span>{Math.round((progress / 9) * 100)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div className="bg-indigo-600 h-2 rounded-full transition-all duration-300" style={{ width: `${(progress / 9) * 100}%` }} />
                        </div>
                    </div>
                </div>

                {/* Questions */}
                {PHQ9_QUESTIONS.map((question, idx) => (
                    <div key={idx} className={`bg-white dark:bg-gray-800 rounded-2xl border transition-all duration-200 p-5 shadow-sm ${
                        answers[idx] !== null ? 'border-indigo-300 dark:border-indigo-700' : 'border-gray-200 dark:border-gray-700'
                    }`}>
                        <div className="flex gap-3 mb-4">
                            <span className="shrink-0 h-7 w-7 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 text-xs font-bold flex items-center justify-center">{idx + 1}</span>
                            <p className="text-sm font-medium text-gray-800 dark:text-gray-200 leading-relaxed">{question}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            {OPTIONS.map(opt => (
                                <button
                                    key={opt.value}
                                    onClick={() => handleAnswer(idx, opt.value)}
                                    className={`px-3 py-2.5 rounded-xl text-xs font-medium text-left transition-all cursor-pointer border ${
                                        answers[idx] === opt.value
                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                                            : 'bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20'
                                    }`}
                                >
                                    <span className="font-bold mr-1">{opt.value}</span> — {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}

                {/* Submit */}
                <button
                    onClick={handleSubmit}
                    disabled={!allAnswered || submitting}
                    className="w-full py-4 rounded-2xl font-bold text-base transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg hover:shadow-indigo-500/30"
                >
                    {submitting ? "Submitting..." : allAnswered ? "Submit & See Results" : `Answer all questions (${progress}/9 done)`}
                </button>

                <p className="text-center text-xs text-gray-400 dark:text-gray-600 pb-4">
                    PHQ-9 is a validated clinical screening tool. This is not a substitute for professional medical advice.
                </p>
            </div>
        </div>
    );
}
