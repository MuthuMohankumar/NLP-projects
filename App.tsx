import React, { useState, useEffect, useMemo } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'; // Using for structure, though logic is mostly state-driven in SPA
import { AppStep, TargetLanguage, SpeakerType, UserProfile, RecordingData, TaskPrompt } from './types';
import { UI_STRINGS, STATIC_READING_PROMPTS } from './constants';
import ConsentForm from './components/ConsentForm';
import Recorder from './components/Recorder';
import { generateFreeSpeechPrompt, generateReadingPrompt } from './services/geminiService';
import { uploadRecordings } from './services/audioService';
import { Mic, Languages, User, ArrowRight, UploadCloud, CheckCircle2, Sparkles } from 'lucide-react';

const App = () => {
  // --- State ---
  const [step, setStep] = useState<AppStep>(AppStep.INTRO);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    language: TargetLanguage.HINDI,
    speakerType: SpeakerType.ADULT,
    consentGiven: false,
    parentalConsentGiven: false
  });
  
  const [recordings, setRecordings] = useState<RecordingData[]>([]);
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0);
  const [activeTasks, setActiveTasks] = useState<TaskPrompt[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // --- Handlers ---

  const handleProfileChange = (field: keyof UserProfile, value: any) => {
    setUserProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleNextStep = async () => {
    switch (step) {
      case AppStep.INTRO:
        setStep(AppStep.CONSENT);
        break;
      case AppStep.CONSENT:
        if (userProfile.consentGiven && (userProfile.speakerType === SpeakerType.ADULT || userProfile.parentalConsentGiven)) {
          setStep(AppStep.MIC_CHECK);
        } else {
          alert("Please provide necessary consent to proceed.");
        }
        break;
      case AppStep.MIC_CHECK:
        // Initialize Tasks
        const initialTasks = STATIC_READING_PROMPTS[userProfile.language] || STATIC_READING_PROMPTS[TargetLanguage.ENGLISH];
        setActiveTasks([...initialTasks]);
        setStep(AppStep.TASK_READING);
        break;
      case AppStep.TASK_READING:
        // Transition to Free Speech if reading is done
        // We'll add the free speech task dynamically
        setIsGenerating(true);
        const freeSpeechTask = await generateFreeSpeechPrompt(userProfile.language, userProfile.speakerType);
        if (freeSpeechTask) {
           setActiveTasks(prev => [...prev, freeSpeechTask]);
           setCurrentTaskIndex(prev => prev + 1);
           setStep(AppStep.TASK_FREE_SPEECH);
        } else {
           // Fallback if AI fails
           const fallback: TaskPrompt = { 
               id: 'static_fs', 
               type: 'free_speech', 
               text: 'Describe your hometown and what you like about it.' 
            };
           setActiveTasks(prev => [...prev, fallback]);
           setCurrentTaskIndex(prev => prev + 1);
           setStep(AppStep.TASK_FREE_SPEECH);
        }
        setIsGenerating(false);
        break;
      case AppStep.TASK_FREE_SPEECH:
        setStep(AppStep.REVIEW_UPLOAD);
        break;
      case AppStep.REVIEW_UPLOAD:
        setIsUploading(true);
        await uploadRecordings(recordings);
        setIsUploading(false);
        setStep(AppStep.COMPLETED);
        break;
      default:
        break;
    }
  };

  const handleGenerateNewReadingTask = async () => {
      setIsGenerating(true);
      const newTask = await generateReadingPrompt(userProfile.language);
      if (newTask) {
          // Insert after current task or replace? Let's add to the list
          setActiveTasks(prev => {
              const newlist = [...prev];
              // Insert it right after the current one so it's next
              newlist.splice(currentTaskIndex + 1, 0, newTask); 
              return newlist;
          });
          // Move to it immediately? Or let user finish current?
          // The button is usually pressed when user wants a different task. 
          // Let's replace the current task if they haven't recorded yet, or append if they have.
          // For simplicity in this demo, we append and move next.
          setCurrentTaskIndex(prev => prev + 1);
      }
      setIsGenerating(false);
  };

  const handleRecordingComplete = (blob: Blob, duration: number) => {
    const currentTask = activeTasks[currentTaskIndex];
    const newRecording: RecordingData = {
      id: `${currentTask.id}_${Date.now()}`,
      blob,
      url: URL.createObjectURL(blob),
      duration,
      taskType: currentTask.type,
      promptId: currentTask.id
    };

    // Upsert recording for this task
    setRecordings(prev => {
      const filtered = prev.filter(r => r.promptId !== currentTask.id);
      return [...filtered, newRecording];
    });
  };

  const hasRecordingForCurrentTask = useMemo(() => {
    const currentTask = activeTasks[currentTaskIndex];
    if (!currentTask) return false;
    return recordings.some(r => r.promptId === currentTask.id);
  }, [recordings, activeTasks, currentTaskIndex]);


  // --- Renders ---

  const renderIntro = () => (
    <div className="flex flex-col gap-6 max-w-md w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-slate-900">{UI_STRINGS.title}</h1>
        <p className="text-slate-600">{UI_STRINGS.subtitle}</p>
      </div>

      <div className="space-y-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
            <Languages className="w-4 h-4" /> Select Language
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[TargetLanguage.HINDI, TargetLanguage.TAMIL].map(lang => (
              <button
                key={lang}
                onClick={() => handleProfileChange('language', lang)}
                className={`p-3 rounded-lg text-sm font-medium transition-all ${
                  userProfile.language === lang 
                    ? 'bg-indigo-600 text-white shadow-md' 
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
           <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
            <User className="w-4 h-4" /> Speaker Age Group
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[SpeakerType.ADULT, SpeakerType.CHILD].map(type => (
              <button
                key={type}
                onClick={() => handleProfileChange('speakerType', type)}
                className={`p-3 rounded-lg text-sm font-medium transition-all ${
                  userProfile.speakerType === type
                    ? 'bg-indigo-600 text-white shadow-md' 
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button 
        onClick={handleNextStep}
        className="w-full py-4 bg-slate-900 text-white rounded-xl font-semibold shadow-lg hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
      >
        {UI_STRINGS.startBtn} <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );

  const renderConsent = () => (
     <div className="flex flex-col gap-6 max-w-md w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
        <h2 className="text-2xl font-bold text-slate-900 text-center">{UI_STRINGS.consentTitle}</h2>
        <ConsentForm 
            isAdult={userProfile.speakerType === SpeakerType.ADULT}
            onConsentChange={(val) => handleProfileChange('consentGiven', val)}
            onParentalConsentChange={(val) => handleProfileChange('parentalConsentGiven', val)}
        />
        <button 
            onClick={handleNextStep}
            disabled={!userProfile.consentGiven || (userProfile.speakerType === SpeakerType.CHILD && !userProfile.parentalConsentGiven)}
            className="w-full py-4 bg-slate-900 text-white rounded-xl font-semibold shadow-lg hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
            {UI_STRINGS.nextBtn}
        </button>
     </div>
  );

  const renderMicCheck = () => (
    <div className="flex flex-col gap-6 max-w-md w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="text-center">
             <h2 className="text-2xl font-bold text-slate-900">{UI_STRINGS.micCheckTitle}</h2>
             <p className="text-slate-600 mt-2">{UI_STRINGS.micCheckDesc}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 text-center">
            <p className="text-xl font-medium text-slate-800 mb-6">"Hello, testing one two three."</p>
            {/* Dummy recorder that doesn't save, just visualizes */}
            <Recorder onRecordingComplete={() => {}} /> 
        </div>

        <button 
            onClick={handleNextStep}
            className="w-full py-4 bg-slate-900 text-white rounded-xl font-semibold shadow-lg hover:bg-slate-800 transition-all"
        >
            Everything Looks Good
        </button>
    </div>
  );

  const renderTask = () => {
    const task = activeTasks[currentTaskIndex];
    const isFreeSpeech = task.type === 'free_speech';
    
    // Logic for navigation
    const isLastTask = currentTaskIndex === activeTasks.length - 1 && step === AppStep.TASK_FREE_SPEECH;
    
    // We handle moving to next task vs next step (Free Speech)
    const handleNextTaskAction = () => {
        if (step === AppStep.TASK_READING) {
            // Check if there are more reading tasks statically defined
            const nextIndex = currentTaskIndex + 1;
            if (activeTasks[nextIndex] && activeTasks[nextIndex].type === 'reading') {
                setCurrentTaskIndex(nextIndex);
            } else {
                // Done with reading, move to free speech step
                handleNextStep();
            }
        } else {
            // In free speech, next means finish
            handleNextStep();
        }
    };

    return (
        <div className="flex flex-col gap-6 max-w-lg w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                    {isFreeSpeech ? 'Free Speech Task' : `Reading Task ${currentTaskIndex + 1}`}
                </span>
                {step === AppStep.TASK_READING && (
                    <button 
                        onClick={handleGenerateNewReadingTask}
                        disabled={isGenerating}
                        className="text-xs flex items-center gap-1 text-slate-500 hover:text-indigo-600 transition-colors disabled:opacity-50"
                    >
                        <Sparkles className="w-3 h-3" />
                        {isGenerating ? 'Generating...' : 'New Sentence'}
                    </button>
                )}
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 min-h-[200px] flex flex-col justify-center items-center text-center gap-4 relative overflow-hidden">
                {isGenerating ? (
                    <div className="flex flex-col items-center animate-pulse">
                         <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
                         <p className="text-slate-500">AI is creating a prompt for you...</p>
                    </div>
                ) : (
                    <>
                        <p className="text-2xl md:text-3xl leading-relaxed font-medium text-slate-800">
                            {task.text}
                        </p>
                        {task.translation && (
                            <p className="text-sm text-slate-500 italic border-t pt-4 w-full border-slate-100">
                                {task.translation}
                            </p>
                        )}
                    </>
                )}
            </div>

            <Recorder 
                key={task.id} // Re-mount recorder for new tasks to reset state
                onRecordingComplete={handleRecordingComplete}
                onDiscard={() => {
                     // Remove recording from state
                     setRecordings(prev => prev.filter(r => r.promptId !== task.id));
                }}
            />

            <button 
                onClick={handleNextTaskAction}
                disabled={!hasRecordingForCurrentTask || isGenerating}
                className="w-full py-4 bg-slate-900 text-white rounded-xl font-semibold shadow-lg hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
                {step === AppStep.TASK_FREE_SPEECH ? 'Finish & Submit' : 'Next Task'} <ArrowRight className="w-4 h-4" />
            </button>
        </div>
    );
  };

  const renderReviewUpload = () => (
      <div className="flex flex-col gap-6 max-w-md w-full animate-in fade-in slide-in-from-bottom-4 duration-500 text-center">
          <UploadCloud className="w-16 h-16 text-indigo-600 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-900">{UI_STRINGS.uploading}</h2>
          <div className="w-full bg-slate-200 rounded-full h-2.5 dark:bg-slate-200 overflow-hidden">
             <div className="bg-indigo-600 h-2.5 rounded-full animate-[loading_2s_ease-in-out_infinite] w-2/3"></div>
          </div>
          <p className="text-slate-500 text-sm">Please wait while we secure your contribution.</p>
      </div>
  );

  const renderCompleted = () => (
      <div className="flex flex-col gap-6 max-w-md w-full animate-in fade-in slide-in-from-bottom-4 duration-500 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
             <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">All Done!</h2>
          <p className="text-slate-600">{UI_STRINGS.success}</p>
          <div className="bg-slate-50 p-6 rounded-xl text-left text-sm text-slate-600 space-y-2">
              <p><strong>Total Recordings:</strong> {recordings.length}</p>
              <p><strong>Language:</strong> {userProfile.language}</p>
          </div>
          <button 
             onClick={() => window.location.reload()}
             className="w-full py-3 bg-white border border-slate-300 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-all"
          >
             Start New Session
          </button>
      </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
       {/* Header */}
       <header className="bg-white border-b border-slate-200 py-4 px-6 sticky top-0 z-10">
          <div className="max-w-4xl mx-auto flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                 <Mic className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-slate-900 tracking-tight">LinguaVoice</span>
          </div>
       </header>

       {/* Main Content */}
       <main className="flex-1 flex flex-col items-center justify-center p-6">
          {step === AppStep.INTRO && renderIntro()}
          {step === AppStep.CONSENT && renderConsent()}
          {step === AppStep.MIC_CHECK && renderMicCheck()}
          {(step === AppStep.TASK_READING || step === AppStep.TASK_FREE_SPEECH) && renderTask()}
          {step === AppStep.REVIEW_UPLOAD && renderReviewUpload()}
          {step === AppStep.COMPLETED && renderCompleted()}
       </main>

        {/* Footer */}
        <footer className="py-6 text-center text-slate-400 text-xs">
            &copy; {new Date().getFullYear()} LinguaVoice Open Dataset Project
        </footer>
    </div>
  );
};

export default App;
