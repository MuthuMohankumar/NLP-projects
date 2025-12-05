import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, RotateCcw, CheckCircle, Trash2 } from 'lucide-react';
import AudioVisualizer from './AudioVisualizer';

interface RecorderProps {
  onRecordingComplete: (blob: Blob, duration: number) => void;
  onDiscard?: () => void;
}

const Recorder: React.FC<RecorderProps> = ({ onRecordingComplete, onDiscard }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  // Changed from NodeJS.Timeout to number to support browser environments
  const timerRef = useRef<number | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  // Initialize Microphone
  const startMicrophone = async () => {
    try {
      const streamData = await navigator.mediaDevices.getUserMedia({ audio: true });
      setStream(streamData);
      return streamData;
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Microphone access is required to record.");
      return null;
    }
  };

  const startRecording = async () => {
    let currentStream = stream;
    if (!currentStream) {
      currentStream = await startMicrophone();
    }
    if (!currentStream) return;

    audioChunksRef.current = [];
    const mediaRecorder = new MediaRecorder(currentStream);
    mediaRecorderRef.current = mediaRecorder;

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        audioChunksRef.current.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      const url = URL.createObjectURL(blob);
      setAudioBlob(blob);
      setAudioUrl(url);
      if (onRecordingComplete) {
        // Pass blob immediately, but user can still re-record
        onRecordingComplete(blob, duration);
      }
    };

    mediaRecorder.start();
    setIsRecording(true);
    
    // Timer
    setDuration(0);
    // Explicitly use window.setInterval to ensure return type is number
    timerRef.current = window.setInterval(() => {
      setDuration((prev) => prev + 1);
    }, 1000);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      
      // Stop the tracks to release the mic (optional, keeping it hot for re-record is often better)
      // stream?.getTracks().forEach(track => track.stop());
      // setStream(null);
    }
  };

  const playRecording = () => {
    if (audioUrl && audioPlayerRef.current) {
        audioPlayerRef.current.src = audioUrl;
        audioPlayerRef.current.play();
        setIsPlaying(true);
        audioPlayerRef.current.onended = () => setIsPlaying(false);
    }
  };

  const deleteRecording = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    setDuration(0);
    if (onDiscard) onDiscard();
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
      }
      if (stream) stream.getTracks().forEach(track => track.stop());
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (audioBlob) {
    return (
      <div className="flex flex-col items-center gap-4 w-full p-4 bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="w-full flex items-center justify-between">
           <span className="text-sm font-semibold text-slate-600">Recorded Audio ({formatTime(duration)})</span>
           <CheckCircle className="w-5 h-5 text-green-500" />
        </div>
        
        <audio ref={audioPlayerRef} className="hidden" />
        
        <div className="flex gap-4 w-full">
            <button 
                onClick={playRecording} 
                disabled={isPlaying}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors font-medium"
            >
                {isPlaying ? 'Playing...' : <><Play className="w-4 h-4" /> Playback</>}
            </button>
            <button 
                onClick={deleteRecording} 
                className="flex items-center justify-center gap-2 py-3 px-4 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
            >
                <Trash2 className="w-4 h-4" /> Discard
            </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <AudioVisualizer stream={stream} isRecording={isRecording} />
      
      <div className="text-center">
        <div className="text-3xl font-mono text-slate-800 font-bold mb-2">
            {formatTime(duration)}
        </div>
        <p className="text-sm text-slate-500">
            {isRecording ? 'Recording in progress...' : 'Ready to record'}
        </p>
      </div>

      {!isRecording ? (
        <button
          onClick={startRecording}
          className="group relative flex items-center justify-center w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 shadow-lg hover:shadow-red-500/30 transition-all transform hover:scale-105"
        >
           <Mic className="w-8 h-8 text-white" />
           <span className="absolute -bottom-8 text-xs font-medium text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
             Start
           </span>
        </button>
      ) : (
        <button
          onClick={stopRecording}
          className="group relative flex items-center justify-center w-16 h-16 rounded-full bg-slate-800 hover:bg-slate-900 shadow-lg transition-all transform hover:scale-105"
        >
          <Square className="w-6 h-6 text-white fill-current" />
          <span className="absolute -bottom-8 text-xs font-medium text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
             Stop
           </span>
        </button>
      )}
      
      {!isRecording && !stream && (
         <button onClick={() => startMicrophone()} className="text-xs text-indigo-600 underline">
            Enable Microphone
         </button>
      )}
    </div>
  );
};

export default Recorder;