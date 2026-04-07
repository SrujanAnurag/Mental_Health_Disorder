import React from 'react';
import Link from 'next/link';

export default function Footer() {
    return (
        <footer className="bg-white border-t border-gray-100 py-8 mt-auto w-full">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center">
                <div className="flex items-center justify-center space-x-2 mb-4">
                    <span className="text-lg font-bold text-gray-900">MHD-A</span>
                </div>
                <p className="text-gray-500 text-sm mb-2 font-medium">
                    &copy; {new Date().getFullYear()} MHD-A. All rights reserved.
                </p>
                <p className="text-gray-400 text-xs text-center max-w-2xl mb-4">
                    Deep Learning-Based Multimodal Analysis System for early detection of mental health disorders.
                </p>
                <div className="text-sm font-medium text-indigo-600">
                    Developed by Srujan
                </div>
                <div className="flex space-x-6 mt-6">
                    <Link href="/about" className="text-gray-400 hover:text-indigo-600 transition-colors text-sm">
                        About
                    </Link>
                    <Link href="/privacy" className="text-gray-400 hover:text-indigo-600 transition-colors text-sm">
                        Privacy
                    </Link>
                    <Link href="/terms" className="text-gray-400 hover:text-indigo-600 transition-colors text-sm">
                        Terms
                    </Link>
                </div>
            </div>
        </footer>
    );
}
