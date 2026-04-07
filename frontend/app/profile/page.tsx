"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { User, Activity, AlertCircle, CheckCircle } from 'lucide-react';

export default function ProfilePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [userRole, setUserRole] = useState('patient');

    const [formData, setFormData] = useState({
        name: '',
        age: '',
        height: '',
        weight: '',
        medical_conditions: '',
        medications: '',
        sleep_hours: '',
        exercise_frequency: '',
        substance_use: '',
        diet: ''
    });

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }
        setUserRole(localStorage.getItem('role') || 'patient');
        fetchProfile(token);
    }, [router]);

    const fetchProfile = async (token: string) => {
        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
            const response = await axios.get(`${API_URL}/profile/me`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            const data = response.data;
            setFormData({
                name: data.name || '',
                age: data.age || '',
                height: data.height || '',
                weight: data.weight || '',
                medical_conditions: data.medical_conditions || '',
                medications: data.medications || '',
                sleep_hours: data.sleep_hours || '',
                exercise_frequency: data.exercise_frequency || 'Sedentary',
                substance_use: data.substance_use || '',
                diet: data.diet || ''
            });
        } catch (error: any) {
            console.error("Failed to fetch profile", error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage({ text: '', type: '' });

        try {
            const token = localStorage.getItem('token');
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
            
            const payload = {
                name: formData.name || null,
                age: formData.age ? parseInt(formData.age, 10) : null,
                height: formData.height ? parseFloat(formData.height) : null,
                weight: formData.weight ? parseFloat(formData.weight) : null,
                medical_conditions: formData.medical_conditions || null,
                medications: formData.medications || null,
                sleep_hours: formData.sleep_hours ? parseFloat(formData.sleep_hours) : null,
                exercise_frequency: formData.exercise_frequency || null,
                substance_use: formData.substance_use || null,
                diet: formData.diet || null
            };

            await axios.put(`${API_URL}/profile/me`, payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setMessage({ text: 'Profile updated successfully!', type: 'success' });
        } catch (error) {
            console.error("Failed to update profile", error);
            setMessage({ text: 'Failed to update profile. Please try again.', type: 'error' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white">Loading Profile...</div>;

    return (
        <div className="min-h-[calc(100vh-64px)] bg-gray-50 dark:bg-transparent text-gray-900 dark:text-white py-8 px-4 sm:px-6 lg:px-8 font-sans transition-colors duration-300">
            <div className="max-w-4xl mx-auto space-y-8">
                
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm dark:shadow-md border border-gray-200 dark:border-gray-700 transition-colors">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
                            <span className="text-4xl">{userRole === 'clinician' || userRole === 'researcher' ? '🩺' : '👋'}</span>
                            {userRole === 'clinician' || userRole === 'researcher'
                                ? `Dr. ${formData.name || 'Clinician'} — Your Profile`
                                : `Welcome, ${formData.name || 'Patient'}!`}
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-2">
                            {userRole === 'clinician' || userRole === 'researcher'
                                ? 'Manage your clinician account details below.'
                                : 'Manage your personal and physical health details below.'}
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => router.push(userRole === 'clinician' || userRole === 'researcher' ? '/clinician' : '/dashboard')}
                            className="px-5 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium"
                        >
                            {userRole === 'clinician' || userRole === 'researcher' ? 'Back to Patient Panel' : 'Back to Dashboard'}
                        </button>
                    </div>
                </div>

                {message.text && (
                    <div className={`p-4 rounded-xl flex items-center gap-3 ${message.type === 'success' ? 'bg-green-900/30 border border-green-500 text-green-400' : 'bg-red-900/30 border border-red-500 text-red-400'}`}>
                        {message.type === 'success' ? <CheckCircle className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
                        {message.text}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Personal Details */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm dark:shadow-md border border-gray-200 dark:border-gray-700 transition-colors">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center border-b border-gray-100 dark:border-gray-700 pb-4">
                            <User className="h-5 w-5 mr-2 text-indigo-500" /> Personal Details
                        </h2>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 p-3 outline-none"
                                    placeholder="e.g., John Doe"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Age</label>
                                <input
                                    type="number"
                                    name="age"
                                    value={formData.age}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 p-3 outline-none"
                                    placeholder="e.g., 28"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Height (in cm)</label>
                                <input
                                    type="number"
                                    name="height"
                                    step="0.1"
                                    value={formData.height}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 p-3 outline-none"
                                    placeholder="e.g., 175"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Weight (in kg)</label>
                                <input
                                    type="number"
                                    name="weight"
                                    step="0.1"
                                    value={formData.weight}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 p-3 outline-none"
                                    placeholder="e.g., 70"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Medical & Lifestyle */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm dark:shadow-md border border-gray-200 dark:border-gray-700 transition-colors">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center border-b border-gray-100 dark:border-gray-700 pb-4">
                            <Activity className="h-5 w-5 mr-2 text-rose-500" /> Health & Lifestyle
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Existing Medical Conditions</label>
                                <textarea
                                    name="medical_conditions"
                                    value={formData.medical_conditions}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 p-3 h-24 resize-none outline-none"
                                    placeholder="e.g., Asthma, Diabetes, none..."
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Current Medications</label>
                                <textarea
                                    name="medications"
                                    value={formData.medications}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 p-3 h-24 resize-none outline-none"
                                    placeholder="e.g., Lexapro 10mg daily..."
                                />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Average Sleep (Hours/Night)</label>
                                <input
                                    type="number"
                                    name="sleep_hours"
                                    step="0.1"
                                    value={formData.sleep_hours}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 p-3 outline-none"
                                    placeholder="e.g., 7.5"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Exercise Frequency</label>
                                <select 
                                    name="exercise_frequency"
                                    value={formData.exercise_frequency}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 p-3 outline-none"
                                >
                                    <option value="Sedentary">Sedentary (Little to no exercise)</option>
                                    <option value="Lightly Active">Lightly Active (1-3 days/week)</option>
                                    <option value="Moderately Active">Moderately Active (3-5 days/week)</option>
                                    <option value="Very Active">Very Active (6-7 days/week)</option>
                                </select>
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Substance Use (Alcohol, Caffeine, Smoking)</label>
                                <input
                                    type="text"
                                    name="substance_use"
                                    value={formData.substance_use}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 p-3 outline-none"
                                    placeholder="e.g., 2 cups coffee daily, occasional alcohol"
                                />
                            </div>
                            
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Diet & Nutrition</label>
                                <input
                                    type="text"
                                    name="diet"
                                    value={formData.diet}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 p-3 outline-none"
                                    placeholder="e.g., Vegetarian, Balanced, High Sugar..."
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full bg-indigo-600 text-white py-4 px-4 rounded-xl hover:bg-indigo-700 transition-all font-bold disabled:opacity-70 disabled:cursor-not-allowed shadow-lg hover:shadow-indigo-500/30 text-lg"
                    >
                        {saving ? "Saving Changes..." : "Save Profile Details"}
                    </button>
                </form>
            </div>
        </div>
    );
}
