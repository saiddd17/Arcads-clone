
import React, { useState, useEffect, useCallback } from 'react';
import ActorLibrary from './components/ActorLibrary';
import VideoPreview from './components/VideoPreview';
import RightPanel from './components/RightPanel';
import { AI_ACTORS } from './constants';
import { AIActor, AspectRatio, VoiceTone, GenerationStatus, AppState, ActorCustomization } from './types';
import { AIService } from './services/aiService';

const App: React.FC = () => {
  const [customActors, setCustomActors] = useState<AIActor[]>([]);
  const [selectedActor, setSelectedActor] = useState<AIActor>(AI_ACTORS[0]);
  const [script, setScript] = useState('');
  const [language, setLanguage] = useState('English (US)');
  const [tone, setTone] = useState<VoiceTone>('Friendly');
  const [ratio, setRatio] = useState<AspectRatio>('9:16');
  
  const [appState, setAppState] = useState<AppState>({
    status: GenerationStatus.IDLE,
    progress: 0,
    message: ''
  });
  
  const [videoUrl, setVideoUrl] = useState<string | undefined>();
  const [previewUrl, setPreviewUrl] = useState<string | undefined>();
  const [isOptimizing, setIsOptimizing] = useState(false);

  useEffect(() => {
    const checkApiKey = async () => {
      // @ts-ignore
      if (window.aistudio && !(await window.aistudio.hasSelectedApiKey())) {
        // Handled in generate
      }
    };
    checkApiKey();
  }, []);

  const handleActorSelect = (actor: AIActor) => {
    setSelectedActor(actor);
    setVideoUrl(undefined);
    setPreviewUrl(undefined);
  };

  const handleActorUpload = (actor: AIActor) => {
    setCustomActors(prev => [actor, ...prev]);
    setSelectedActor(actor);
    setVideoUrl(undefined);
    setPreviewUrl(undefined);
  };

  const handleOptimizeScript = async () => {
    if (!script) return;
    setIsOptimizing(true);
    try {
      const optimized = await AIService.optimizeScript(script, selectedActor, tone);
      setScript(optimized);
    } catch (error) {
      console.error(error);
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleCustomizeActor = async (config: ActorCustomization) => {
    setAppState({ status: GenerationStatus.CUSTOMIZING_ACTOR, progress: 40, message: 'Customizing actor appearance...' });
    try {
      const newThumbnail = await AIService.customizeActor(selectedActor, config);
      const updatedActor = { ...selectedActor, thumbnail: newThumbnail };
      
      // Update in library if it was custom
      if (selectedActor.isCustom) {
        setCustomActors(prev => prev.map(a => a.id === selectedActor.id ? updatedActor : a));
      } else {
        // If it was a default actor, we make it a session custom one
        const customVersion: AIActor = { 
          ...updatedActor, 
          id: `mod-${selectedActor.id}-${Date.now()}`, 
          isCustom: true,
          name: `${selectedActor.name} (Mod)`
        };
        setCustomActors(prev => [customVersion, ...prev]);
        setSelectedActor(customVersion);
      }
      
      setAppState({ status: GenerationStatus.IDLE, progress: 0, message: 'Actor updated!' });
    } catch (error) {
      console.error(error);
      setAppState({ status: GenerationStatus.ERROR, progress: 0, message: 'Customization failed.' });
    }
  };

  const handleGenerate = async () => {
    if (!script) {
      alert("Please enter a script first!");
      return;
    }

    // @ts-ignore
    if (window.aistudio && !(await window.aistudio.hasSelectedApiKey())) {
      // @ts-ignore
      await window.aistudio.openSelectKey();
    }

    setAppState({ status: GenerationStatus.GENERATING_PREVIEW, progress: 10, message: 'Generating scene preview...' });
    
    try {
      // 1. Generate Preview Frame (Optional, but gives immediate feedback)
      // If the user already customized the actor, we might use that thumbnail directly
      const preview = await AIService.generatePreviewFrame(selectedActor, script);
      setPreviewUrl(preview);
      
      // 2. Generate Video
      const generatedVideoUrl = await AIService.generateVideo(
        selectedActor, 
        script, 
        ratio, 
        (status, progress, message) => setAppState({ status, progress, message })
      );

      if (generatedVideoUrl) {
        setVideoUrl(generatedVideoUrl);
        setAppState({ status: GenerationStatus.COMPLETED, progress: 100, message: 'Generation Complete!' });
      } else {
        throw new Error("Failed to generate video");
      }
    } catch (error: any) {
      console.error(error);
      if (error.message === 'API_KEY_ERROR') {
        alert("Requested entity was not found. Please re-select a valid API key from a paid GCP project.");
        // @ts-ignore
        await window.aistudio.openSelectKey();
      }
      setAppState({ status: GenerationStatus.ERROR, progress: 0, message: 'Generation failed.' });
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#0a0a0a] overflow-hidden text-white">
      <aside className="w-72 flex-shrink-0 border-r border-white/10 flex flex-col h-full bg-[#0d0d0d]">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-emerald-500 flex items-center justify-center font-bold text-lg">V</div>
          <h1 className="text-xl font-bold tracking-tight">VividAI</h1>
        </div>
        <ActorLibrary 
          selectedActorId={selectedActor.id} 
          onSelect={handleActorSelect} 
          customActors={customActors}
          onUpload={handleActorUpload}
        />
      </aside>

      <main className="flex-1 flex flex-col relative">
        <header className="h-16 border-b border-white/10 flex items-center justify-between px-8 bg-[#0a0a0a]/50 backdrop-blur-md z-10">
          <div className="flex items-center gap-4">
             <div className="flex flex-col">
               <span className="text-xs text-gray-500 uppercase tracking-widest font-bold">Project Name</span>
               <span className="text-sm font-medium">Untitled Social Ad</span>
             </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="text-[10px] font-bold uppercase tracking-widest text-purple-400 border border-purple-500/30 px-3 py-1.5 rounded-full bg-purple-500/5 hover:bg-purple-500/10 transition-all">Studio Pro</button>
          </div>
        </header>

        <div className="flex-1 relative">
          <VideoPreview 
            actor={selectedActor} 
            videoUrl={videoUrl}
            previewUrl={previewUrl}
            ratio={ratio} 
            status={appState.status}
            script={script}
          />
        </div>

        <div className="h-20 border-t border-white/10 bg-[#0d0d0d] px-8 flex items-center justify-between z-10">
          <div className="flex-1 flex flex-col max-w-xl pr-12">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                {appState.status === GenerationStatus.IDLE ? 'Ready to generate' : appState.message}
              </span>
              <span className="text-[10px] text-gray-500">{appState.progress}%</span>
            </div>
            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
              <div 
                className={`h-full bg-gradient-to-r from-purple-500 to-emerald-500 transition-all duration-500 ease-out`} 
                style={{ width: `${appState.progress}%` }}
              ></div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => {
                setVideoUrl(undefined);
                setPreviewUrl(undefined);
                setAppState({ status: GenerationStatus.IDLE, progress: 0, message: '' });
              }}
              className="px-6 py-2.5 rounded-full text-xs font-bold border border-white/10 hover:bg-white/5 transition-all"
            >
              Reset
            </button>
            <button 
              onClick={handleGenerate}
              disabled={appState.status !== GenerationStatus.IDLE && appState.status !== GenerationStatus.COMPLETED && appState.status !== GenerationStatus.ERROR}
              className="px-8 py-2.5 rounded-full text-xs font-bold bg-white text-black hover:bg-white/90 transition-all flex items-center gap-2 shadow-lg shadow-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
              Generate Video
            </button>
          </div>
        </div>
      </main>

      <aside className="w-80 flex-shrink-0">
        <RightPanel 
          script={script} 
          setScript={setScript}
          language={language}
          setLanguage={setLanguage}
          tone={tone}
          setTone={setTone}
          ratio={ratio}
          setRatio={setRatio}
          onOptimize={handleOptimizeScript}
          isOptimizing={isOptimizing}
          onCustomizeActor={handleCustomizeActor}
          generationStatus={appState.status}
        />
      </aside>
    </div>
  );
};

export default App;
