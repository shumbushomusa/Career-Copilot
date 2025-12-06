import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { MicrophoneIcon, SpeakerWaveIcon, StopIcon } from '@heroicons/react/24/solid';

const InterviewCoach: React.FC = () => {
  const [connected, setConnected] = useState(false);
  const [isTalking, setIsTalking] = useState(false);
  const [status, setStatus] = useState<string>("Ready to start");
  const videoRef = useRef<HTMLVideoElement>(null);
  
  // Refs for audio handling to avoid re-renders
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const nextStartTimeRef = useRef<number>(0);

  const disconnect = () => {
    // Cleanup audio context and stream
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    setConnected(false);
    setStatus("Session ended");
    setIsTalking(false);
  };

  const connect = async () => {
    setStatus("Connecting...");
    try {
      const apiKey = process.env.API_KEY;
      if (!apiKey) throw new Error("No API Key");
      
      const ai = new GoogleGenAI({ apiKey });
      
      // Audio Contexts
      const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = inputAudioContext; // Keep ref for cleanup

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const config = {
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: "You are a professional interview coach. Conduct a behavioral interview for a Project Manager role. Ask one question at a time. Keep responses concise and encouraging.",
        },
      };

      const sessionPromise = ai.live.connect({
        ...config,
        callbacks: {
          onopen: () => {
            setStatus("Live Session Active");
            setConnected(true);
            
            // Input Pipeline
            const source = inputAudioContext.createMediaStreamSource(stream);
            const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcm16 = floatTo16BitPCM(inputData);
              const base64 = arrayBufferToBase64(pcm16);
              
              sessionPromiseRef.current?.then(session => {
                 session.sendRealtimeInput({
                   media: {
                     mimeType: 'audio/pcm;rate=16000',
                     data: base64
                   }
                 });
              });
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContext.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
             const base64Audio = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
             if (base64Audio) {
               setIsTalking(true);
               const audioData = base64ToArrayBuffer(base64Audio);
               
               // Decode using output context (24k)
               const audioBuffer = await decodeAudioData(audioData, outputAudioContext, 24000);
               
               const source = outputAudioContext.createBufferSource();
               source.buffer = audioBuffer;
               source.connect(outputAudioContext.destination);
               
               // Gapless playback logic
               const currentTime = outputAudioContext.currentTime;
               const startTime = Math.max(nextStartTimeRef.current, currentTime);
               source.start(startTime);
               nextStartTimeRef.current = startTime + audioBuffer.duration;
               
               source.onended = () => {
                 // Simple heuristic to turn off talking indicator after buffer
                 if (outputAudioContext.currentTime >= nextStartTimeRef.current) {
                    setIsTalking(false);
                 }
               };
             }
          },
          onclose: () => {
            disconnect();
          },
          onerror: (err) => {
            console.error(err);
            setStatus("Error: " + err.message);
            disconnect();
          }
        }
      });
      
      sessionPromiseRef.current = sessionPromise;

    } catch (e: any) {
      setStatus("Connection Failed: " + e.message);
      console.error(e);
    }
  };

  // Helper Utils for Audio
  const floatTo16BitPCM = (float32Array: Float32Array) => {
    const int16Array = new Int16Array(float32Array.length);
    for (let i = 0; i < float32Array.length; i++) {
      let s = Math.max(-1, Math.min(1, float32Array[i]));
      int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    return int16Array.buffer;
  };

  const arrayBufferToBase64 = (buffer: ArrayBuffer) => {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  };

  const base64ToArrayBuffer = (base64: string) => {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  };

  const decodeAudioData = async (
    arrayBuffer: ArrayBuffer, 
    ctx: AudioContext, 
    sampleRate: number
  ) => {
    // Custom PCM decoding since browser decodeAudioData expects headers usually
    const dataInt16 = new Int16Array(arrayBuffer);
    const float32 = new Float32Array(dataInt16.length);
    for (let i = 0; i < dataInt16.length; i++) {
        float32[i] = dataInt16[i] / 32768.0;
    }
    
    const audioBuffer = ctx.createBuffer(1, float32.length, sampleRate);
    audioBuffer.copyToChannel(float32, 0);
    return audioBuffer;
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8">
      <div className="relative">
        <div className={`w-40 h-40 rounded-full flex items-center justify-center transition-all duration-300 ${
          connected 
            ? isTalking ? "bg-indigo-500 shadow-[0_0_40px_rgba(99,102,241,0.6)] animate-pulse" : "bg-green-500 shadow-lg"
            : "bg-slate-300"
        }`}>
          {connected ? (
            <SpeakerWaveIcon className="w-20 h-20 text-white" />
          ) : (
            <MicrophoneIcon className="w-20 h-20 text-slate-500" />
          )}
        </div>
        {connected && (
          <div className="absolute -bottom-2 right-0 bg-red-500 text-white text-xs px-2 py-1 rounded-full animate-pulse">
            LIVE
          </div>
        )}
      </div>

      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-slate-800">Mock Interview Coach</h2>
        <p className="text-slate-600">{status}</p>
      </div>

      <div className="flex gap-4">
        {!connected ? (
          <button 
            onClick={connect}
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-semibold shadow-lg transition transform hover:scale-105"
          >
            Start Interview
          </button>
        ) : (
          <button 
            onClick={disconnect}
            className="px-8 py-3 bg-red-500 hover:bg-red-600 text-white rounded-full font-semibold shadow-lg transition"
          >
            <span className="flex items-center gap-2">
              <StopIcon className="w-5 h-5" /> End Session
            </span>
          </button>
        )}
      </div>
      
      <p className="text-xs text-slate-400 max-w-md">
        Powered by Gemini 2.5 Native Audio. Ensure your microphone is allowed.
        Latency optimized for real-time conversation.
      </p>
    </div>
  );
};

export default InterviewCoach;
