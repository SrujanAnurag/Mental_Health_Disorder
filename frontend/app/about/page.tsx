import React from 'react';
import Link from 'next/link';
import { Brain, Activity, Shield, ArrowRight } from 'lucide-react';

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-transparent flex flex-col transition-colors duration-300">
            <main className="flex-grow">
                {/* Hero Section */}
                <div className="bg-indigo-600 dark:bg-indigo-950 text-white py-20 px-4 sm:px-6 lg:px-8 border-b border-indigo-700 dark:border-indigo-900 transition-colors duration-300">
                    <div className="max-w-4xl mx-auto text-center">
                        <Brain className="h-16 w-16 mx-auto mb-6 text-indigo-200 dark:text-indigo-300" />
                        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-white">
                            About MHD-A
                        </h1>
                        <p className="text-xl text-indigo-100 dark:text-gray-300 max-w-2xl mx-auto">
                            Multimodal Health Diagnostics & Analytics (MHD-A) is an advanced tool leveraging AI to provide comprehensive mental health insights.
                        </p>
                    </div>
                </div>

                {/* Content Section */}
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
                    
                    {/* Mission */}
                    <div className="text-center max-w-3xl mx-auto">
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Our Mission</h2>
                        <p className="text-lg text-gray-600 dark:text-gray-400">
                            We believe that mental health tracking should be as sophisticated as physical health tracking. By combining text sentiment, vocal tones, and facial expressions, we create a multidimensional approach to psychological well-being detection and monitoring.
                        </p>
                    </div>

                    {/* Features Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-gray-200 dark:border-gray-800 transition-colors">
                        <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 text-center hover:shadow-md transition-shadow">
                            <div className="h-12 w-12 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center mx-auto mb-6 border border-indigo-200 dark:border-indigo-800/50">
                                <Activity className="h-6 w-6" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Multimodal Analysis</h3>
                            <p className="text-gray-600 dark:text-gray-400">
                                Analyzes your text, audio recordings, and video expressions to provide a holistic view of your emotional state and detect hidden stressors.
                            </p>
                        </div>
                        
                        <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 text-center hover:shadow-md transition-shadow">
                            <div className="h-12 w-12 bg-rose-50 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 rounded-xl flex items-center justify-center mx-auto mb-6 border border-rose-200 dark:border-rose-800/50">
                                <Brain className="h-6 w-6" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Deep Insights</h3>
                            <p className="text-gray-600 dark:text-gray-400">
                                Provides actionable metrics on depression, anxiety, trauma, and overall stress levels by mapping out trends in your journal entries over time.
                            </p>
                        </div>

                        <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 text-center hover:shadow-md transition-shadow">
                            <div className="h-12 w-12 bg-green-50 dark:bg-green-900/40 text-green-600 dark:text-green-400 rounded-xl flex items-center justify-center mx-auto mb-6 border border-green-200 dark:border-green-800/50">
                                <Shield className="h-6 w-6" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Secure & Private</h3>
                            <p className="text-gray-600 dark:text-gray-400">
                                Your data is protected by HIPAA-compliant encryption pipelines. Your journal entries and physical attributes are stored securely and privately.
                            </p>
                        </div>
                    </div>

                    {/* Model Performance Metrics */}
                    <div className="pt-8 border-t border-gray-200 dark:border-gray-800 transition-colors">
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 text-center">Model Performance</h2>
                        <p className="text-gray-500 dark:text-gray-400 text-center mb-8">Benchmark accuracy on publicly validated research datasets.</p>
                        <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 uppercase text-xs tracking-wider">
                                    <tr>
                                        <th className="px-6 py-4 text-left">Modality</th>
                                        <th className="px-6 py-4 text-left">Model</th>
                                        <th className="px-6 py-4 text-left">Trained On</th>
                                        <th className="px-6 py-4 text-left">Benchmark Accuracy</th>
                                        <th className="px-6 py-4 text-left">Architecture</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-100 dark:divide-gray-800">
                                    {[
                                        { modality: '📝 Text', model: 'distilbert-base-uncased-emotion', dataset: 'dair-ai/emotion (20K tweets)', accuracy: '93.1%', arch: 'DistilBERT Transformer', color: 'text-indigo-600 dark:text-indigo-400' },
                                        { modality: '🎤 Audio', model: 'wav2vec2-lg-xlsr-en-emotion', dataset: 'RAVDESS (7,356 recordings)', accuracy: '65.2%', arch: 'Wav2Vec 2.0 (Facebook AI)', color: 'text-rose-600 dark:text-rose-400' },
                                        { modality: '🎥 Video', model: 'facial_emotions_image_detection', dataset: 'FER-2013 (35,887 images)', accuracy: '66.4%', arch: 'Vision Transformer (ViT)', color: 'text-green-600 dark:text-green-400' },
                                    ].map((row, i) => (
                                        <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                            <td className={`px-6 py-4 font-semibold ${row.color}`}>{row.modality}</td>
                                            <td className="px-6 py-4 font-mono text-xs text-gray-700 dark:text-gray-300">{row.model}</td>
                                            <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{row.dataset}</td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400">
                                                    {row.accuracy}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{row.arch}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <p className="text-xs text-gray-400 dark:text-gray-600 mt-3 text-center">* Audio/Video accuracies reflect known benchmark limitations of FER-2013 and RAVDESS datasets.</p>
                    </div>

                    {/* Call to Action */}
                    <div className="bg-gray-900 dark:bg-black text-white rounded-3xl p-10 text-center mt-12 border border-gray-800 transition-colors bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
                        <h2 className="text-3xl font-bold mb-4 text-white">Start Taking Control of Your Mental Health</h2>
                        <p className="text-gray-300 dark:text-gray-400 mb-8 max-w-xl mx-auto">
                            Join our platform today and begin maintaining a detailed, multimodal journal mapped against advanced AI diagnostics.
                        </p>
                        <Link href="/register" className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-gray-900 dark:text-white bg-white dark:bg-gray-800 dark:hover:bg-gray-700 hover:bg-gray-50 transition-colors">
                            Create Your Account <ArrowRight className="ml-2 h-5 w-5" />
                        </Link>
                    </div>

                </div>
            </main>
        </div>
    );
}
