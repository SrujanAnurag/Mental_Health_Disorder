"use client";
import React, { useState, useRef, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import { useRouter } from 'next/navigation';
import { Activity, Radio, StopCircle, Save, ArrowLeft, Video } from 'lucide-react';

export default function LiveAnalysisPage() {
    const router = useRouter();
    const webcamRef = useRef<Webcam>(null);
    const [isStreaming, setIsStreaming] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [results, setResults] = useState<any>(null);
    const [socket, setSocket] = useState<WebSocket | null>(null);
    const [error, setError] = useState<string>("");

    // Video Recording State
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const [capturing, setCapturing] = useState(false);
    const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);

    const handleStartCaptureClick = useCallback(() => {
        setCapturing(true);
        if (webcamRef.current && webcamRef.current.stream) {
            mediaRecorderRef.current = new MediaRecorder(webcamRef.current.stream, {
                mimeType: "video/webm"
            });
            mediaRecorderRef.current.addEventListener(
                "dataavailable",
                ({ data }) => {
                    if (data.size > 0) {
                        setRecordedChunks((prev) => [...prev, data]);
                    }
                }
            );
            mediaRecorderRef.current.start();
        }
    }, [webcamRef, setCapturing, mediaRecorderRef]);

    const handleStopCaptureClick = useCallback(() => {
        if (mediaRecorderRef.current) {
            mediaRecorderRef.current.stop();
        }
        setCapturing(false);
    }, [mediaRecorderRef, setCapturing]);

    const handleDownload = useCallback(() => {
        if (recordedChunks.length) {
            const blob = new Blob(recordedChunks, {
                type: "video/webm"
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            document.body.appendChild(a);
            a.style.display = "none";
            a.href = url;
            a.download = `session-recording-${new Date().toISOString()}.webm`;
            a.click();
            window.URL.revokeObjectURL(url);
            setRecordedChunks([]);
        }
    }, [recordedChunks]);

    // Auto-download when capturing stops and we have chunks
    useEffect(() => {
        if (!capturing && recordedChunks.length > 0) {
            handleDownload();
        }
    }, [capturing, recordedChunks, handleDownload]);

    const videoConstraints = {
        width: 640,
        height: 480,
        facingMode: "user"
    };

    useEffect(() => {
        return () => {
            if (socket) {
                socket.close();
            }
        };
    }, [socket]);

    const startAnalysis = () => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }

        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
        const WS_URL = API_URL.replace(/^http/, 'ws');
        const ws = new WebSocket(`${WS_URL}/ws/live-analysis?token=${token}`);

        ws.onopen = () => {
            console.log("Connected to Live Analysis WebSocket");
            setIsStreaming(true);
            setError("");
        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.error) {
                console.error("Server Error:", data.error);
                return;
            }
            setResults(data);
        };

        ws.onerror = (event) => {
            console.error("WebSocket Error:", event);
            setError("Connection failed. Ensure backend is running.");
            setIsStreaming(false);
        };

        ws.onclose = () => {
            console.log("Disconnected");
            setIsStreaming(false);
        };

        setSocket(ws);
    };

    const stopAnalysis = () => {
        if (socket) {
            socket.close();
            setSocket(null);
        }
        setIsStreaming(false);
        setIsRecording(false);
        setResults(null);
    };

    const captureAndSend = useCallback(() => {
        if (webcamRef.current && socket && socket.readyState === WebSocket.OPEN) {
            const imageSrc = webcamRef.current.getScreenshot();
            if (imageSrc) {
                socket.send(JSON.stringify({
                    frame: imageSrc,
                    save: isRecording
                }));
            }
        }
    }, [socket, isRecording]);

    // Send frame every 200ms (5 FPS)
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isStreaming) {
            interval = setInterval(captureAndSend, 200);
        }
        return () => clearInterval(interval);
    }, [isStreaming, captureAndSend]);

    const getRiskColor = (score: number) => {
        if (score > 0.7) return "text-red-600";
        if (score > 0.4) return "text-orange-500";
        return "text-green-600";
    };

    return (
        <div className="min-h-[calc(100vh-64px)] bg-gray-50 dark:bg-transparent text-gray-900 dark:text-white p-4 sm:p-8 transition-colors duration-300">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div className="flex items-center">
                        <button onClick={() => router.back()} className="mr-4 p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-full transition-colors">
                            <ArrowLeft className="h-6 w-6" />
                        </button>
                        <h1 className="text-3xl font-bold flex items-center text-gray-900 dark:text-white">
                            <Activity className="h-8 w-8 text-indigo-500 mr-3" />
                            Live Emotion Analysis
                        </h1>
                    </div>
                    <div className="flex gap-4">
                        {!isStreaming ? (
                            <button
                                onClick={startAnalysis}
                                className="flex items-center px-6 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-semibold transition-colors shadow-lg shadow-indigo-500/30"
                            >
                                <Radio className="mr-2 h-5 w-5" /> Start Live Stream
                            </button>
                        ) : (
                            <button
                                onClick={stopAnalysis}
                                className="flex items-center px-6 py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition-colors shadow-lg shadow-red-500/30"
                            >
                                <StopCircle className="mr-2 h-5 w-5" /> Stop Stream
                            </button>
                        )}
                    </div>
                </div>

                {error && (
                    <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded-lg mb-6">
                        {error}
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Webcam View */}
                    <div className="lg:col-span-2 space-y-4">
                        <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-black border border-gray-800 aspect-video">
                            <Webcam
                                audio={false}
                                ref={webcamRef}
                                screenshotFormat="image/jpeg"
                                videoConstraints={videoConstraints}
                                className="w-full h-full object-cover"
                            />

                            {/* Recording Indicator */}
                            {isRecording && (
                                <div className="absolute top-4 right-4 flex items-center bg-red-600/90 text-white px-3 py-1 rounded-full text-sm font-medium animate-pulse">
                                    <div className="w-2 h-2 bg-white rounded-full mr-2"></div>
                                    REC
                                </div>
                            )}

                            {/* Face Overlay (Mock) */}
                            {isStreaming && (
                                <div className="absolute border-2 border-indigo-500/50 rounded-lg w-48 h-48 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
                            )}
                        </div>

                        {/* Controls Container */}
                        <div className="flex flex-col gap-4">

                            {/* Video Recording Controls */}
                            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl flex justify-between items-center border border-gray-200 dark:border-gray-700 transition-colors">
                                <div>
                                    <h3 className="font-semibold text-gray-900 dark:text-white">Session Recording</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Record and download this session video.</p>
                                </div>
                                {capturing ? (
                                    <button
                                        onClick={handleStopCaptureClick}
                                        className="flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors animate-pulse"
                                    >
                                        <StopCircle className="mr-2 h-4 w-4" />
                                        Stop & Save
                                    </button>
                                ) : (
                                    <button
                                        onClick={handleStartCaptureClick}
                                        disabled={!isStreaming}
                                        className="flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <Video className="mr-2 h-4 w-4" />
                                        Record Video
                                    </button>
                                )}
                            </div>

                             {/* Dataset Collection Controls */}
                            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl flex justify-between items-center border border-gray-200 dark:border-gray-700 transition-colors">
                                <div>
                                    <h3 className="font-semibold text-gray-900 dark:text-white">Dataset Contribution</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Share anonymous frames for model training.</p>
                                </div>
                                <button
                                    onClick={() => setIsRecording(!isRecording)}
                                    disabled={!isStreaming}
                                    className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${isRecording
                                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 hover:bg-emerald-500/30"
                                        : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50"
                                        }`}
                                >
                                    <Save className="mr-2 h-4 w-4" />
                                    {isRecording ? "Stop Contributing" : "Contribute Frames"}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Real-time Results */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 h-fit transition-colors">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 border-b border-gray-100 dark:border-gray-700 pb-2">Analysis Results</h2>

                        {results ? (
                            <div className="space-y-6">
                                {/* Risk Scores */}
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-2 font-medium uppercase tracking-wider">Clinical Risks</p>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <span>Depression</span>
                                            <span className={`font-bold ${getRiskColor(results.depression)}`}>
                                                {(results.depression * 100).toFixed(1)}%
                                            </span>
                                        </div>
                                        <div className="w-full bg-gray-700 rounded-full h-2">
                                            <div
                                                className={`h-2 rounded-full transition-all duration-300 ${results.depression > 0.5 ? 'bg-indigo-500' : 'bg-gray-500'}`}
                                                style={{ width: `${results.depression * 100}%` }}
                                            ></div>
                                        </div>

                                        <div className="flex justify-between items-center">
                                            <span>Anxiety</span>
                                            <span className={`font-bold ${getRiskColor(results.anxiety)}`}>
                                                {(results.anxiety * 100).toFixed(1)}%
                                            </span>
                                        </div>
                                        <div className="w-full bg-gray-700 rounded-full h-2">
                                            <div
                                                className="h-2 rounded-full bg-indigo-500 transition-all duration-300"
                                                style={{ width: `${results.anxiety * 100}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>

                                {/* Emotions */}
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-2 font-medium uppercase tracking-wider">Detected Emotions</p>
                                    <div className="grid grid-cols-2 gap-2">
                                        {Object.entries(results.emotions || {}).map(([emotion, score]: [string, any]) => (
                                            <div key={emotion} className="bg-gray-50 dark:bg-gray-700/50 p-2 rounded flex justify-between items-center text-sm border border-gray-200 dark:border-transparent">
                                                <span className="capitalize text-gray-700 dark:text-gray-300">{emotion}</span>
                                                <span className="font-mono text-gray-900 dark:text-white">{(score * 100).toFixed(0)}%</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="text-xs text-gray-400 dark:text-gray-500 mt-4 text-center">
                                    Inference Time: ~150ms
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                                <Activity className="h-12 w-12 mb-4 opacity-20" />
                                <p className="text-gray-600 dark:text-gray-500">Start stream to see live metrics</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
