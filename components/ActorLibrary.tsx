
import React, { useRef } from 'react';
import { AI_ACTORS } from '../constants';
import { AIActor, Vibe } from '../types';

interface Props {
  selectedActorId: string;
  onSelect: (actor: AIActor) => void;
  customActors: AIActor[];
  onUpload: (actor: AIActor) => void;
}

const ActorLibrary: React.FC<Props> = ({ selectedActorId, onSelect, customActors, onUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        const newActor: AIActor = {
          id: `custom-${Date.now()}`,
          name: 'Custom Actor',
          vibe: Vibe.CUSTOM,
          thumbnail: base64,
          gender: 'female', // Default
          isCustom: true
        };
        onUpload(newActor);
      };
      reader.readAsDataURL(file);
    }
  };

  const allActors = [...customActors, ...AI_ACTORS];

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-white/10 flex justify-between items-center">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400">AI Actor Library</h2>
          <div className="mt-1 text-[10px] text-gray-500">{allActors.length} Models Available</div>
        </div>
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
          title="Upload Custom Actor"
        >
          <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileUpload} 
          accept="image/*" 
          className="hidden" 
        />
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <div className="grid grid-cols-2 gap-3">
          {allActors.map((actor) => (
            <button
              key={actor.id}
              onClick={() => onSelect(actor)}
              className={`group relative flex flex-col items-center rounded-xl overflow-hidden transition-all duration-300 ${
                selectedActorId === actor.id 
                  ? 'ring-2 ring-purple-500 ring-offset-2 ring-offset-[#0a0a0a]' 
                  : 'hover:opacity-80'
              }`}
            >
              <div className="aspect-[3/4] w-full bg-neutral-900 overflow-hidden relative">
                <img 
                  src={actor.thumbnail} 
                  alt={actor.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {actor.isCustom && (
                   <div className="absolute top-2 left-2 bg-purple-500 text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase">Custom</div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60"></div>
              </div>
              <div className="absolute bottom-2 left-2 right-2 text-left">
                <p className="text-[10px] font-medium text-white truncate">{actor.name}</p>
                <p className="text-[8px] text-gray-300 truncate opacity-80">{actor.vibe}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ActorLibrary;
