import React, { useState, useEffect, useRef } from 'react';

interface VideoCallModalProps {
  consultationId: string;
  doctorName: string;
  clientName: string;
  userType: 'doctor' | 'client';
  token: string;
  onClose: () => void;
}

interface MessageLine {
  sender: string;
  text: string;
  timestamp: Date;
}

const VideoCallModal: React.FC<VideoCallModalProps> = ({
  consultationId,
  doctorName,
  clientName,
  userType,
  token,
  onClose,
}) => {
  import { API_BASE as _API_BASE } from '../utils/apiBase';
const API = _API_BASE + '/api';
  const peerRole = userType === 'doctor' ? 'Patient' : 'Doctor';
  const myRoleName = userType === 'doctor' ? `Dr. ${doctorName}` : clientName;
  const targetPeerName = userType === 'doctor' ? clientName : `Dr. ${doctorName}`;

  // Call States
  const [callJoined, setCallJoined] = useState(false);
  const [peerConnected, setPeerConnected] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number>(30 * 60); // 30 minutes in seconds
  const [activeTab, setActiveTab] = useState<'video' | 'transcript' | 'notes'>('video');
  const [meetUrl, setMeetUrl] = useState<string | null>(null);
  const [inputMeetUrl, setInputMeetUrl] = useState('');
  const [isSavingUrl, setIsSavingUrl] = useState(false);
  const [showWorkspace, setShowWorkspace] = useState(true);

  const meetUrlWithParams = meetUrl
    ? `${meetUrl}${meetUrl.includes('?') ? '&' : '?'}consultationId=${consultationId}&token=${token}`
    : '';

  // Signaling poll interval ref
  const signalingIntervalRef = useRef<any>(null);
  const isListeningRef = useRef(false);

  // Transcript states
  const [transcriptLines, setTranscriptLines] = useState<MessageLine[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Notes States
  const [generatedNotes, setGeneratedNotes] = useState<string>('');
  const [isGeneratingNotes, setIsGeneratingNotes] = useState(false);
  const [notesSaveStatus, setNotesSaveStatus] = useState<string>('');

  // Simulation state counter
  const simStepRef = useRef<number>(0);
  const simTimeoutRef = useRef<any>(null);
  const isSimulatingRef = useRef(false);

  // 1. Initialize speech recognition & media streams
  useEffect(() => {
    // Web Speech API configuration
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = 'en-IN'; // Indian English/common language localization
      
      rec.onresult = (event: any) => {
        const lastResult = event.results[event.results.length - 1];
        if (lastResult.isFinal) {
          const text = lastResult[0].transcript.trim();
          if (text) {
            appendTranscript(myRoleName, text);
          }
        }
      };

      rec.onerror = (err: any) => {
        console.error('Speech Recognition Error:', err);
      };

      rec.onend = () => {
        if (isListeningRef.current) {
          try { rec.start(); } catch (e) {} // Auto-restart if user wanted it on
        }
      };

      recognitionRef.current = rec;
    }

    joinCallSession();

    // Call duration countdown
    const countdown = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => {
      clearInterval(countdown);
      cleanupCall();
    };
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const cleanupCall = () => {
    // Stop recognition
    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      recognitionRef.current.stop();
    }
    // Stop signaling interval
    if (signalingIntervalRef.current) {
      clearInterval(signalingIntervalRef.current);
    }
    // Clear simulation timeouts
    if (simTimeoutRef.current) {
      clearTimeout(simTimeoutRef.current);
    }
    
    // Notify server of leave
    fetch(`${API}/consultations/${consultationId}/call/leave`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    }).catch(() => {});
  };

  // 2. Signaling loop & joins
  const joinCallSession = async () => {
    try {
      const res = await fetch(`${API}/consultations/${consultationId}/call/join`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCallJoined(true);
        if (data.callState && data.callState.meetUrl) {
          setMeetUrl(data.callState.meetUrl);
          setInputMeetUrl(data.callState.meetUrl);
        }
        // Start signaling poll interval (every 1.5 seconds)
        signalingIntervalRef.current = setInterval(pollSignaling, 1500);
      }
    } catch (err) {
      console.error('Failed to join call session:', err);
    }
  };

  const pollSignaling = async () => {
    try {
      const res = await fetch(`${API}/consultations/${consultationId}/call/signal`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) return;
      const data = await res.json();

      // Handle Peer Connection status
      if (data.peerActive) {
        setPeerConnected(true);
      } else {
        setPeerConnected(false);
      }

      if (data.meetUrl) {
        setMeetUrl(data.meetUrl);
      }

      // Sync transcript lines from server if not in simulation mode
      if (!isSimulatingRef.current && data.messages) {
        setTranscriptLines(prev => {
          if (data.messages.length > prev.length) {
            return data.messages.map((m: any) => ({
              sender: m.sender,
              text: m.text,
              timestamp: new Date(m.timestamp)
            }));
          }
          return prev;
        });
      }
    } catch (err) {
      console.error('Signaling Polling error:', err);
    }
  };

  // 4. Local mic speech-to-text toggle
  const toggleListening = () => {
    const rec = recognitionRef.current;
    if (!rec) {
      alert('Speech-to-text is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    if (isListening) {
      rec.stop();
      setIsListening(false);
      isListeningRef.current = false;
    } else {
      setIsListening(true);
      isListeningRef.current = true;
      try {
        rec.start();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const appendTranscript = async (sender: string, text: string) => {
    const newLine = { sender, text, timestamp: new Date() };
    setTranscriptLines(prev => [
      ...prev,
      newLine
    ]);

    if (!isSimulatingRef.current) {
      try {
        await fetch(`${API}/consultations/${consultationId}/call/message`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(newLine)
        });
      } catch (err) {
        console.error('Failed to sync transcript line to server:', err);
      }
    }
  };

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    appendTranscript(myRoleName, chatInput.trim());
    setChatInput('');
  };

  const handleSaveMeetUrl = async () => {
    if (!inputMeetUrl.trim() || !inputMeetUrl.includes('meet.google.com/')) {
      alert('Please enter a valid Google Meet URL (e.g., https://meet.google.com/abc-defg-hij)');
      return;
    }

    setIsSavingUrl(true);
    try {
      const res = await fetch(`${API}/consultations/${consultationId}/meet-url`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ meetUrl: inputMeetUrl.trim() })
      });
      const data = await res.json();
      if (res.ok) {
        setMeetUrl(data.meetUrl);
        alert('Google Meet link saved & shared successfully!');
      } else {
        alert(data.error || 'Failed to save Google Meet link.');
      }
    } catch (err) {
      console.error(err);
      alert('Network error: Failed to save Google Meet link.');
    } finally {
      setIsSavingUrl(false);
    }
  };

  // 5. Speech Synthesis Helper for Simulated Partner speaking
  const speakSimulatedText = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      // Pick a suitable voice if available
      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find(v => v.lang.startsWith('en') && v.name.includes('Google'));
      if (preferred) utterance.voice = preferred;
      window.speechSynthesis.speak(utterance);
    }
  };

  // 6. Interactive Telehealth Simulation Engine
  const startSimulationMode = () => {
    if (isSimulating) return;
    setIsSimulating(true);
    isSimulatingRef.current = true;
    setPeerConnected(true); // show simulated peer video avatar
    simStepRef.current = 0;
    runSimulationSteps();
  };

  const runSimulationSteps = () => {
    const doctorScript = [
      "Hello! Welcome to our virtual consultation slot. I am Dr. Rao. How are you feeling today?",
      "I see. Let's do a symptom screening. Do you currently have a headache, a high fever, cough, or stomach cramps?",
      "Thank you for sharing. Based on these symptoms, I am diagnosing this under classical Migraine or acute URTI. I recommend Sumatriptan 50mg or Metformin if it is sugar related. Please avoid screen time, rest in a quiet, dark room, and drink plenty of warm water. I am generating your AI clinical notes copy now.",
    ];

    const clientScript = [
      "Hello Doctor! Thank you for the session. I've been feeling extremely unwell since yesterday.",
      "Yes, I have had a severe throbbing headache on the right side, along with a high fever of 101 F and a sore throat.",
      "Yes, light hurts my eyes, and I feel slightly dizzy too. Are there any medications or lifestyle changes I should start, Doctor?",
    ];

    const script = userType === 'doctor' ? clientScript : doctorScript;
    const step = simStepRef.current;

    if (step < script.length) {
      // Simulate delay in speaking
      const delay = step === 0 ? 1500 : 12000;
      simTimeoutRef.current = setTimeout(() => {
        const text = script[step];
        appendTranscript(targetPeerName, text);
        speakSimulatedText(text);
        
        simStepRef.current = step + 1;
        runSimulationSteps();
      }, delay);
    }
  };

  // 7. Get Agent notes and summaries
  const generateAINotes = async () => {
    if (transcriptLines.length === 0) {
      alert('Transcript is empty. Speak or type some messages first, or turn on the simulator.');
      return;
    }

    setIsGeneratingNotes(true);
    setNotesSaveStatus('');
    setActiveTab('notes');

    const fullTranscriptText = transcriptLines
      .map(line => `[${line.timestamp.toLocaleTimeString()}] ${line.sender}: ${line.text}`)
      .join('\n');

    try {
      const res = await fetch(`${API}/consultations/${consultationId}/generate-notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ transcript: fullTranscriptText })
      });
      const data = await res.json();
      if (res.ok) {
        setGeneratedNotes(data.notes);
        setNotesSaveStatus('✅ AI notes generated and saved to database successfully!');
      } else {
        setNotesSaveStatus(`❌ Error: ${data.error || 'Failed to compile notes'}`);
      }
    } catch {
      setNotesSaveStatus('❌ Network error: Could not reach backend AI engine.');
    } finally {
      setIsGeneratingNotes(false);
    }
  };

  // Toggle buttons

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col font-sans text-slate-100 overflow-hidden">
      {/* ── Header Bar ── */}
      <div className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between shadow-md flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-3.5 h-3.5 bg-rose-500 rounded-full animate-ping" />
          <div>
            <h2 className="text-sm font-extrabold tracking-wide uppercase text-slate-200">
              Telehealth Virtual Room
            </h2>
            <p className="text-xs text-slate-400">
              Consultation ID: <span className="font-mono">{consultationId}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-slate-800 border border-slate-700 px-3.5 py-1.5 rounded-xl flex items-center gap-2 text-xs font-semibold">
            <span className="text-slate-400">Session Limit:</span>
            <span className="text-amber-400 font-mono text-sm">{formatTime(timeLeft)}</span>
          </div>

          <div className="bg-slate-850 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase border border-slate-700 tracking-wider">
            {peerConnected ? (
              <span className="text-emerald-400 flex items-center gap-1">🟢 Connected</span>
            ) : (
              <span className="text-amber-400 flex items-center gap-1 animate-pulse">⏳ Awaiting Peer</span>
            )}
          </div>
        </div>
      </div>

      {/* ── Main Dashboard Content Grid ── */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        
        {/* Left Column: Video Feeds */}
        <div className="flex-1 bg-slate-950 p-6 flex flex-col justify-between overflow-hidden border-r border-slate-900">
          
          {/* Tabs for small screen viewing */}
          <div className="flex lg:hidden bg-slate-900 p-1 rounded-xl mb-4 self-center w-full max-w-sm">
            {(['video', 'transcript', 'notes'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg uppercase tracking-wide transition-all ${
                  activeTab === tab ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Video Container (Visible on LG, or if activeTab === 'video' on mobile) */}
          <div className={`flex-1 min-h-0 relative ${
            activeTab === 'video' ? 'flex' : 'hidden lg:flex'
          }`}>
            {isSimulating ? (
              /* Simulation UI Card */
              <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden relative shadow-inner flex items-center justify-center w-full h-full">
                <div className="text-center p-6 flex flex-col items-center">
                  <div className="relative mb-6 animate-pulse">
                    <div className="w-24 h-24 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-5xl shadow-lg border-2 border-indigo-400">
                      {userType === 'doctor' ? '🧑‍⚕️' : '👨‍⚕️'}
                    </div>
                    <div className="absolute inset-0 rounded-full border-4 border-emerald-400 animate-ping opacity-60" />
                  </div>
                  <h4 className="font-extrabold text-slate-200 text-sm tracking-wide">{targetPeerName}</h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Simulated Interactive Partner
                  </p>
                </div>
                <div className="absolute top-4 left-4 bg-slate-950/80 backdrop-blur-md px-3.5 py-1.5 rounded-2xl text-xs font-bold border border-slate-800 shadow">
                  {targetPeerName}
                </div>
                <div className="absolute top-4 right-4 bg-emerald-950/90 text-emerald-300 backdrop-blur px-3 py-1 rounded-full text-[10px] font-extrabold uppercase border border-emerald-700 shadow">
                  Demo Sandbox
                </div>
              </div>
            ) : userType === 'doctor' ? (
              /* Doctor Interface: Input Meet Link */
              <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden relative shadow-inner flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-slate-900 to-slate-950 w-full h-full min-h-[300px]">
                <div className="max-w-md space-y-6">
                  <div className="w-16 h-16 bg-slate-850 border border-slate-800 rounded-2xl flex items-center justify-center text-3xl mx-auto shadow">
                    🎥
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-lg font-extrabold text-white">Start Google Meet Session</h3>
                    <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                      Create a meeting on <a href="https://meet.google.com" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">meet.google.com</a>, copy the link, and paste it below.
                    </p>
                  </div>

                  <div className="space-y-3 w-full">
                    <input
                      type="text"
                      value={inputMeetUrl}
                      onChange={e => setInputMeetUrl(e.target.value)}
                      placeholder="https://meet.google.com/xxx-xxxx-xxx"
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3.5 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-250 text-center font-mono placeholder:text-slate-750"
                    />
                    <button
                      onClick={handleSaveMeetUrl}
                      disabled={isSavingUrl}
                      className="w-full bg-indigo-600 hover:bg-indigo-750 text-white font-extrabold text-xs py-3.5 rounded-2xl shadow transition-colors flex items-center justify-center gap-2"
                    >
                      {isSavingUrl ? 'Saving...' : '💾 Save & Send Invite to Patient'}
                    </button>
                  </div>

                  {meetUrl && (
                    <div className="pt-2">
                      <a
                        href={meetUrlWithParams}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-650 hover:from-emerald-605 hover:to-teal-700 text-white font-extrabold text-xs py-2.5 px-6 rounded-xl shadow transition-all hover:scale-105"
                      >
                        🚀 Launch Saved Meeting
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ) : !meetUrl ? (
              /* Patient Interface: Awaiting Link */
              <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden relative shadow-inner flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-slate-900 to-slate-950 w-full h-full min-h-[300px]">
                <div className="max-w-md space-y-6">
                  <div className="relative mb-2">
                    <div className="w-20 h-20 bg-slate-850 rounded-full flex items-center justify-center text-4xl mx-auto border border-slate-800">⏳</div>
                    <div className="absolute top-0 right-[40%] w-3 h-3 bg-amber-500 rounded-full animate-ping" />
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-lg font-extrabold text-slate-200">Waiting for Meeting Link</h3>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                      Your doctor ({targetPeerName}) is currently preparing the Google Meet session. This dashboard will update automatically as soon as the link is ready.
                    </p>
                  </div>

                  <div className="text-[10px] text-slate-500 leading-normal max-w-xs mx-auto animate-pulse">
                    We've notified the doctor that you're waiting in the virtual room.
                  </div>
                </div>

                {!peerConnected && (
                  <div className="absolute bottom-4 left-4 z-10">
                    <button
                      onClick={startSimulationMode}
                      className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-xs py-2 px-3.5 rounded-xl shadow-md transition-all scale-95 hover:scale-100"
                    >
                      🤖 Start Demo Simulation
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Patient Interface: Launch Meet */
              <div className="w-full h-full bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden relative shadow-inner flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-slate-900 to-slate-950 min-h-[300px]">
                <div className="max-w-md space-y-6">
                  <div className="flex justify-center gap-1.5 mb-2">
                    <span className="w-3.5 h-3.5 rounded-full bg-blue-500 shadow-md shadow-blue-500/50" />
                    <span className="w-3.5 h-3.5 rounded-full bg-red-500 shadow-md shadow-red-500/50" />
                    <span className="w-3.5 h-3.5 rounded-full bg-yellow-500 shadow-md shadow-yellow-500/50" />
                    <span className="w-3.5 h-3.5 rounded-full bg-green-500 shadow-md shadow-green-500/50" />
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-xl font-extrabold tracking-tight text-white bg-gradient-to-r from-blue-400 to-indigo-300 bg-clip-text text-transparent">
                      Google Meet Consultation
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
                      Your doctor has started the session. Click the button below to join the call in a separate window.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-950/60 border border-slate-850 rounded-2xl font-mono text-[11px] text-slate-300 flex items-center justify-between gap-3 shadow-inner w-full">
                    <span className="text-slate-500 uppercase font-sans font-extrabold text-[9px] tracking-wider">Meet Room URL</span>
                    <span className="truncate select-all text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer" title="Click to copy" onClick={() => {
                      navigator.clipboard.writeText(meetUrl);
                      alert('Google Meet link copied!');
                    }}>
                      {meetUrl}
                    </span>
                  </div>

                  <div className="pt-2">
                    <a
                      href={meetUrlWithParams}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-500 hover:from-indigo-600 hover:to-pink-600 text-white font-extrabold text-xs py-3.5 px-8 rounded-2xl shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/35 transition-all transform hover:-translate-y-0.5"
                    >
                      🎥 Launch Google Meet Room
                    </a>
                  </div>

                  <p className="text-[10px] text-slate-500 leading-normal max-w-xs mx-auto">
                    Keep this dashboard tab open in the background so your speech transcriptions and clinical AI notes are captured successfully.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Toggle Transcription & AI Notes Workspace */}
          <div className="my-6 border-t border-slate-900 pt-5 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400">📝 Live Transcription & Clinical Notes Workspace</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-400 border border-indigo-900/60 font-semibold uppercase">Continuous Dictation</span>
            </div>
            <button
              onClick={() => setShowWorkspace(!showWorkspace)}
              className="text-xs font-extrabold text-indigo-400 hover:text-indigo-300 bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl shadow-md transition-all active:scale-95 flex items-center gap-1.5"
            >
              {showWorkspace ? '🙈 Hide Session Notes' : '📂 Show Session Notes'}
            </button>
          </div>

          {/* Expanded Transcription & AI Notes Workspace */}
          {showWorkspace && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2 flex-shrink-0 font-sans">
              {/* Transcription & Chat Panel */}
              <div className="bg-slate-900/40 border border-slate-850 rounded-3xl p-5 flex flex-col h-[380px] shadow-lg">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-350 mb-3 flex items-center gap-1.5">
                  <span>🎙️</span> Transcription Log
                </h4>
                
                {/* Messages list */}
                <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
                  {transcriptLines.length === 0 ? (
                    <div className="text-center py-12 text-slate-650 px-4 flex flex-col items-center justify-center h-full">
                      <span className="text-3xl mb-2">🎙️</span>
                      <p className="text-xs font-bold text-slate-500">Transcription Feed is Empty</p>
                      <p className="text-[10px] mt-1 text-slate-650 max-w-xs leading-normal">
                        Turn on "Voice Transcribe" to capture live dictation during your Meet session, or start typing below!
                      </p>
                    </div>
                  ) : (
                    transcriptLines.map((line, idx) => {
                      const isMe = line.sender === myRoleName;
                      return (
                        <div key={idx} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                          <span className="text-[9px] font-bold text-slate-500 px-1 mb-0.5">
                            {line.sender} · {line.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </span>
                          <div className={`p-3 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                            isMe
                              ? 'bg-indigo-600 text-white rounded-tr-none shadow'
                              : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-750 shadow-inner'
                          }`}>
                            {line.text}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Manual Chat Input */}
                <div className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSendChat()}
                    placeholder="Dictate, type notes or add to transcript..."
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-200"
                  />
                  <button
                    onClick={handleSendChat}
                    className="bg-indigo-600 hover:bg-indigo-750 text-white font-bold text-xs px-4 rounded-xl shadow transition-colors"
                  >
                    Send
                  </button>
                </div>
              </div>

              {/* AI Clinical Notes Agent Panel */}
              <div className="bg-slate-900/40 border border-slate-850 rounded-3xl p-5 flex flex-col h-[380px] shadow-lg">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-indigo-400 mb-3 flex items-center gap-1.5">
                  <span>🤖</span> AI Clinical Notes Agent
                </h4>
                
                <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin flex flex-col justify-between">
                  <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-2xl text-[10px] text-slate-400 leading-relaxed">
                    Parses transcription records to auto-predict diagnosis codes (ICD-11 / NAMASTE) and formulate treatments.
                  </div>

                  <button
                    onClick={generateAINotes}
                    disabled={isGeneratingNotes}
                    className="w-full bg-gradient-to-r from-indigo-500 to-purple-650 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-xs py-3 rounded-xl shadow transition-all disabled:opacity-50 flex-shrink-0"
                  >
                    {isGeneratingNotes ? '🔄 Compiling summaries...' : '🪄 Generate AI Clinical Notes'}
                  </button>

                  {notesSaveStatus && (
                    <p className={`text-[10px] font-bold text-center flex-shrink-0 ${notesSaveStatus.includes('✅') ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {notesSaveStatus}
                    </p>
                  )}

                  {generatedNotes ? (
                    <div className="space-y-2 flex-1 flex flex-col mt-2">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Compiled Medical Notes</span>
                      <textarea
                        value={generatedNotes}
                        onChange={e => setGeneratedNotes(e.target.value)}
                        className="w-full flex-1 min-h-[100px] bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs text-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono resize-none leading-relaxed"
                      />
                    </div>
                  ) : (
                    <div className="flex-1 border border-dashed border-slate-800 rounded-xl flex items-center justify-center text-slate-650 text-xs font-semibold mt-2 min-h-[100px]">
                      No notes compiled yet
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Floating Control Bar */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 bg-slate-900/60 border border-slate-850 p-4 rounded-3xl backdrop-blur-md self-center shadow-lg flex-shrink-0">
            <button
              onClick={toggleListening}
              className={`flex items-center gap-2 px-5 h-12 rounded-full font-bold text-xs shadow-md transition-all hover:scale-105 border uppercase tracking-wider ${
                isListening
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse'
                  : 'bg-indigo-600 text-white border-indigo-500 hover:bg-indigo-700'
              }`}
            >
              <span className="text-base">{isListening ? '🎙️' : '🎙️'}</span>
              {isListening ? 'Recording Voice...' : 'Voice Transcribe'}
            </button>

            <button
              onClick={onClose}
              className="w-16 h-12 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center text-lg shadow-md transition-all hover:scale-105"
              title="Hang Up Session"
            >
              📞
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};

export default VideoCallModal;
