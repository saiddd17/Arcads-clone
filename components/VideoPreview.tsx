
import React, { useRef, useEffect } from 'react';
import { AIActor, AspectRatio, GenerationStatus } from '../types';

interface Props {
  actor: AIActor;
  videoUrl?: string;
  previewUrl?: string;
  ratio: AspectRatio;
  status: GenerationStatus;
  script: string;
}

const VideoPreview: React.FC<Props> = ({ actor, videoUrl, previewUrl, ratio, status, script }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  const getContainerStyle = () => {
    switch (ratio) {
      case '9:16': return 'aspect-[9/16] h-[90%]';
      case '16:9': return 'aspect-[16/9] w-[90%]';
      case '1:1': return 'aspect-square h-[80%]';
      default: return 'aspect-[9/16] h-[90%]';
    }
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-[#0a0a0a] overflow-hidden p-8">
      {/* Background Glow */}
      <div className="absolute inset-0 bg-purple-900/10 blur-[120px] rounded-full"></div>
      
      <div className={`relative ${getContainerStyle()} bg-neutral-900 rounded-2xl overflow-hidden shadow-2xl shadow-black/50 border border-white/10 flex flex-col`}>
        {videoUrl ? (
          <video 
            ref={videoRef}
            src={videoUrl} 
            className="w-full h-full object-cover"
            controls
            autoPlay
            loop
          />
        ) : (
          <div className="relative w-full h-full">
            <img 
              src={previewUrl || actor.thumbnail} 
              alt="Preview" 
              className={`w-full h-full object-cover ${status !== GenerationStatus.IDLE ? 'blur-sm brightness-50' : ''} transition-all duration-700`}
            />
            
            {status !== GenerationStatus.IDLE && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
                <div className="relative w-16 h-16 mb-4">
                  <div className="absolute inset-0 rounded-full border-2 border-purple-500/20"></div>
                  <div className="absolute inset-0 rounded-full border-t-2 border-purple-500 animate-spin"></div>
                </div>
                <h3 className="text-lg font-bold mb-1">Generating Magic...</h3>
                <p className="text-xs text-gray-400 max-w-xs">{status === GenerationStatus.RENDERING_VIDEO ? 'Our AI is animating your actor based on the script.' : 'Preparing assets...'}</p>
              </div>
            )}
            
            {status === GenerationStatus.IDLE && (
              <div className="absolute bottom-10 left-0 right-0 px-6 pointer-events-none">
                 <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-lg border border-white/10 text-center">
                    <p className="text-white text-sm font-medium leading-tight">
                      {script || "Type your script on the right to see it here..."}
                    </p>
                 </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="absolute top-6 left-6 right-6 flex justify-between items-center">
         <div className="flex items-center gap-2 bg-black/40 backdrop-blur px-3 py-1.5 rounded-full border border-white/10">
           <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
           <span className="text-[10px] font-semibold text-white/80 uppercase tracking-widest">{actor.name} - {actor.vibe}</span>
         </div>
      </div>
    </div>
  );
};

export default VideoPreview;
