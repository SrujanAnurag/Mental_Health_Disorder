"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Brain, Menu, X, Sun, Moon } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState('patient');
  const [patientCount, setPatientCount] = useState<number | null>(null);
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role') || 'patient';
    setIsAuthenticated(!!token);
    setUserRole(role);

    // Fetch patient count for clinician badge
    if (token && (role === 'clinician' || role === 'researcher')) {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
      fetch(`${API_URL}/clinician/patients`, {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(r => r.ok ? r.json() : [])
        .then(data => setPatientCount(Array.isArray(data) ? data.length : null))
        .catch(() => setPatientCount(null));
    }
  }, [pathname]);

  const isClinician = userRole === 'clinician' || userRole === 'researcher';

  // Links shown when logged in, based on role
  const authLinks = isClinician
    ? [{ href: '/clinician', label: 'Patient Panel' }, { href: '/profile', label: 'Profile' }]
    : [{ href: '/dashboard', label: 'Dashboard' }, { href: '/phq9', label: 'PHQ-9' }, { href: '/profile', label: 'Profile' }];

  return (
    <nav className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-100 dark:border-gray-800 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0 flex items-center">
              <Brain className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
              <span className="ml-2 text-xl font-bold text-gray-900 dark:text-white tracking-tight">MHD-A</span>
            </Link>
          </div>
          
          <div className="hidden sm:ml-6 sm:flex sm:items-center sm:space-x-4">
            {[{ href: '/', label: 'Home' }, { href: '/about', label: 'About' }].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  pathname === href
                    ? 'text-indigo-600 dark:text-indigo-400 font-semibold border-b-2 border-indigo-600 dark:border-indigo-400 rounded-none'
                    : 'text-gray-500 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400'
                }`}
              >
                {label}
              </Link>
            ))}
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                {authLinks.map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    className={`relative flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-colors ${
                      pathname === href || pathname.startsWith(href + '/')
                        ? 'text-indigo-600 dark:text-indigo-400 font-semibold border-b-2 border-indigo-600 dark:border-indigo-400 rounded-none'
                        : 'text-gray-500 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-md'
                    }`}
                  >
                    {label}
                    {/* Patient count badge on Patient Panel link */}
                    {label === 'Patient Panel' && patientCount !== null && (
                      <span className="ml-1 inline-flex items-center justify-center h-4.5 min-w-[1.25rem] px-1.5 text-[10px] font-bold rounded-full bg-indigo-600 text-white">
                        {patientCount}
                      </span>
                    )}
                  </Link>
                ))}
                {/* Role badge */}
                {isClinician && (
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-full border border-indigo-200 dark:border-indigo-700">
                    Clinician
                  </span>
                )}
                <button 
                  onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('role'); window.location.href = '/login'; }}
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 px-4 py-2 rounded-md text-sm font-medium transition-all shadow-sm cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <>
                <Link href="/login" className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  pathname === '/login'
                    ? 'text-indigo-600 dark:text-indigo-400 font-semibold'
                    : 'text-gray-500 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400'
                }`}>
                  Log In
                </Link>
                <Link href="/register" className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 px-4 py-2 rounded-md text-sm font-medium transition-all shadow-sm">
                  Get Started
                </Link>
              </>
            )}

            {mounted && (
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="ml-2 p-2 rounded-md text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors focus:outline-none"
                aria-label="Toggle Dark Mode"
              >
                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
            )}
          </div>

          <div className="-mr-2 flex items-center sm:hidden">
            {mounted && (
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="mr-2 p-2 rounded-md text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors focus:outline-none"
                aria-label="Toggle Dark Mode"
              >
                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
            )}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
            >
              <span className="sr-only">Open main menu</span>
              {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="sm:hidden bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
          <div className="pt-2 pb-3 space-y-1">
            <Link href="/" className="bg-indigo-50 dark:bg-indigo-900/50 border-indigo-500 text-indigo-700 dark:text-indigo-300 block pl-3 pr-4 py-2 border-l-4 text-base font-medium">
              Home
            </Link>
            {isAuthenticated ? (
              <>
                {authLinks.map(({ href, label }) => (
                  <Link key={href} href={href}
                    className="border-transparent text-gray-500 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 block pl-3 pr-4 py-2 border-l-4 text-base font-medium flex items-center gap-2"
                  >
                    {label}
                    {label === 'Patient Panel' && patientCount !== null && (
                      <span className="inline-flex items-center justify-center h-4 min-w-[1rem] px-1 text-[10px] font-bold rounded-full bg-indigo-600 text-white">
                        {patientCount}
                      </span>
                    )}
                  </Link>
                ))}
                <button
                  onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('role'); window.location.href = '/login'; }}
                  className="w-full text-left border-transparent text-gray-500 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 block pl-3 pr-4 py-2 border-l-4 text-base font-medium"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="border-transparent text-gray-500 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700 block pl-3 pr-4 py-2 border-l-4 text-base font-medium">
                  Log In
                </Link>
                <Link href="/register" className="border-transparent text-gray-500 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700 block pl-3 pr-4 py-2 border-l-4 text-base font-medium">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
