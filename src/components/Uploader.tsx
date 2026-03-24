import React, { useState, useRef } from 'react';
import { UploadCloud, Mic, Square, Loader2, FileText } from 'lucide-react';
import { transcribeLiveAudio } from '../services/geminiService';

interface UploaderProps {
  onAnalyze: (base64: string, mimeType: string) => void;
  isLoading: boolean;
}

export function Uploader({ onAnalyze, isLoading }: UploaderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isQuickTranscribing, setIsQuickTranscribing] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [quickTranscript, setQuickTranscript] = useState<string | null>(null);
  const [isTranscribing, setIsTranscribing] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      onAnalyze(base64String, file.type);
    };
    reader.readAsDataURL(file);
  };

  const startRecording = async (mode: 'analyze' | 'transcribe') => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64String = (reader.result as string).split(',')[1];
          if (mode === 'analyze') {
            onAnalyze(base64String, 'audio/webm');
          } else {
            setIsTranscribing(true);
            try {
              const text = await transcribeLiveAudio(base64String, 'audio/webm');
              setQuickTranscript(text);
            } catch (err) {
              console.error("Transcription failed", err);
              setQuickTranscript("Failed to transcribe audio.");
            } finally {
              setIsTranscribing(false);
            }
          }
        };
        reader.readAsDataURL(blob);
        
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      if (mode === 'analyze') {
        setIsRecording(true);
      } else {
        setIsQuickTranscribing(true);
      }
      setRecordingTime(0);
      
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Could not access microphone. Please check permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && (isRecording || isQuickTranscribing)) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsQuickTranscribing(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-6">
        <div className="relative">
          <div className="absolute inset-0 bg-blue-500 rounded-full blur-xl opacity-20 animate-pulse" />
          <Loader2 className="w-16 h-16 text-blue-600 animate-spin relative z-10" />
        </div>
        <div className="text-center">
          <h3 className="text-xl font-semibold text-gray-900">Analyzing Sales Call...</h3>
          <p className="text-gray-500 mt-2">Gemini is generating transcript, sentiment, and coaching card.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto p-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 tracking-tight mb-4">
          Sales Coaching Intelligence
        </h1>
        <p className="text-lg text-gray-600">
          Upload a recorded call or record live to get instant AI-driven coaching feedback.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Upload Card */}
        <div className="relative group bg-white rounded-2xl border-2 border-dashed border-gray-200 hover:border-blue-500 transition-colors p-8 text-center flex flex-col items-center justify-center min-h-[280px]">
          <input
            type="file"
            accept="audio/*"
            onChange={handleFileUpload}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <UploadCloud className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Upload Audio File</h3>
          <p className="text-sm text-gray-500">MP3, WAV, or M4A up to 50MB</p>
        </div>

        {/* Record & Analyze Card */}
        <div className={`bg-white rounded-2xl border-2 transition-colors p-8 text-center flex flex-col items-center justify-center min-h-[280px] ${isRecording ? 'border-red-500 shadow-lg shadow-red-100' : 'border-gray-200 hover:border-red-500'}`}>
          {!isRecording ? (
            <>
              <button
                onClick={() => startRecording('analyze')}
                disabled={isQuickTranscribing}
                className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mb-4 hover:scale-110 transition-transform disabled:opacity-50 disabled:hover:scale-100"
              >
                <Mic className="w-8 h-8" />
              </button>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Record & Analyze</h3>
              <p className="text-sm text-gray-500">Full coaching dashboard</p>
            </>
          ) : (
            <>
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4 animate-pulse">
                <Mic className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Recording...</h3>
              <p className="text-2xl font-mono text-red-600 mb-6">{formatTime(recordingTime)}</p>
              <button
                onClick={stopRecording}
                className="flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-full font-medium hover:bg-gray-800 transition-colors"
              >
                <Square className="w-4 h-4 fill-current" />
                Stop & Analyze
              </button>
            </>
          )}
        </div>

        {/* Quick Transcribe Card */}
        <div className={`bg-white rounded-2xl border-2 transition-colors p-8 text-center flex flex-col items-center justify-center min-h-[280px] ${isQuickTranscribing ? 'border-emerald-500 shadow-lg shadow-emerald-100' : 'border-gray-200 hover:border-emerald-500'}`}>
          {!isQuickTranscribing ? (
            <>
              <button
                onClick={() => startRecording('transcribe')}
                disabled={isRecording}
                className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-4 hover:scale-110 transition-transform disabled:opacity-50 disabled:hover:scale-100"
              >
                <FileText className="w-8 h-8" />
              </button>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Quick Transcribe</h3>
              <p className="text-sm text-gray-500">Fast transcription only</p>
            </>
          ) : (
            <>
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4 animate-pulse">
                <Mic className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Listening...</h3>
              <p className="text-2xl font-mono text-emerald-600 mb-6">{formatTime(recordingTime)}</p>
              <button
                onClick={stopRecording}
                className="flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-full font-medium hover:bg-gray-800 transition-colors"
              >
                <Square className="w-4 h-4 fill-current" />
                Stop & Transcribe
              </button>
            </>
          )}
        </div>
      </div>

      {/* Quick Transcript Result */}
      {(isTranscribing || quickTranscript) && (
        <div className="mt-8 bg-white rounded-2xl border p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-500" />
            Quick Transcript
          </h3>
          {isTranscribing ? (
            <div className="flex items-center gap-3 text-gray-500">
              <Loader2 className="w-5 h-5 animate-spin" />
              Transcribing with Gemini Flash...
            </div>
          ) : (
            <p className="text-gray-700 whitespace-pre-wrap">{quickTranscript}</p>
          )}
          {quickTranscript && !isTranscribing && (
            <button 
              onClick={() => setQuickTranscript(null)}
              className="mt-4 text-sm text-gray-500 hover:text-gray-700 underline"
            >
              Clear
            </button>
          )}
        </div>
      )}
    </div>
  );
}

