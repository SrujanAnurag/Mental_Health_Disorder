import Link from "next/link";
import { Brain, Check, ArrowRight, Activity, MessageSquare, Video, Mic } from "lucide-react";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between">

      {/* Hero Section */}
      <section className="relative w-full bg-indigo-600 dark:bg-indigo-950 text-white py-24 lg:py-32 overflow-hidden transition-colors duration-300">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 dark:opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
          <h1 className="text-4xl lg:text-6xl font-extrabold tracking-tight mb-6 text-white">
            Early Detection of <span className="text-indigo-200 dark:text-indigo-300">Mental Health</span> Disorders
          </h1>
          <p className="text-xl lg:text-2xl text-indigo-100 dark:text-gray-300 max-w-3xl mb-10">
            Advanced AI analysis of text, audio, and video to identify signs of depression, anxiety, and stress before they escalate.
          </p>
          <div className="flex space-x-4">
            <Link href="/register" className="bg-white text-indigo-600 dark:text-indigo-700 hover:bg-indigo-50 px-8 py-3 rounded-full font-bold text-lg transition-all shadow-lg flex items-center">
              Get Started <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <Link href="/login" className="bg-indigo-700 dark:bg-indigo-800 text-white hover:bg-indigo-800 dark:hover:bg-indigo-700 px-8 py-3 rounded-full font-bold text-lg transition-all shadow-lg border border-indigo-500 dark:border-indigo-600">
              Log In
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900 w-full transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Multimodal Analysis Engine</h2>
            <p className="mt-4 text-gray-600 dark:text-gray-400">We analyze three layers of human expression for maximum accuracy.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 dark:border-gray-700">
              <div className="h-12 w-12 bg-blue-100 dark:bg-blue-900/40 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 mb-6 border border-blue-200 dark:border-blue-800/50">
                <MessageSquare className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Text Analysis</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Uses BERT transformers to detect linguistic markers of depression (e.g., negative self-talk, absolutist words) in your journals.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 dark:border-gray-700">
              <div className="h-12 w-12 bg-purple-100 dark:bg-purple-900/40 rounded-xl flex items-center justify-center text-purple-600 dark:text-purple-400 mb-6 border border-purple-200 dark:border-purple-800/50">
                <Mic className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Voice Biomarkers</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Analyzes speech prosody (pitch, tone, pauses) to identify "flat affect" or anxious tremors often missed by text alone.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 dark:border-gray-700">
              <div className="h-12 w-12 bg-rose-100 dark:bg-rose-900/40 rounded-xl flex items-center justify-center text-rose-600 dark:text-rose-400 mb-6 border border-rose-200 dark:border-rose-800/50">
                <Video className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Facial Micro-expressions</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Detects subtle facial muscle movements correlated with emotional suppression and distress using Computer Vision.
              </p>
            </div>
          </div>
        </div>
      </section>

    </main>
  );
}
