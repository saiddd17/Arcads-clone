
import React, { useState } from 'react';
import { LANGUAGES, TONES, RATIOS } from '../constants';
import { AspectRatio, VoiceTone, ActorCustomization, GenerationStatus } from '../types';

interface Props {
  script: string;
  setScript: (s: string) => void;
  language: string;
  setLanguage: (l: string) => void;
  tone: VoiceTone;
  setTone: (t: VoiceTone) => void;
  ratio: AspectRatio;
  setRatio: (r: AspectRatio) => void;
  onOptimize: () => void;
  isOptimizing: boolean;
  onCustomizeActor: (config: ActorCustomization) => void;
  generationStatus: GenerationStatus;
}

const RightPanel: React.FC<Props> = ({ 
  script, setScript, language, setLanguage, 
  tone, setTone, ratio, setRatio, onOptimize, isOptimizing,
  onCustomizeActor, generationStatus
}) => {
  const [activeTab, setActiveTab] = useState<'script' | 'studio'>('script');
  const [custConfig, setCustConfig] = useState<ActorCustomization>({
    facialFeatures: '',
    clothing: '',
    background: ''
  });

  const isWorking = generationStatus !== GenerationStatus.IDLE && generationStatus !== GenerationStatus.COMPLETED && generationStatus !== GenerationStatus.ERROR;

  return (
    <div className="flex flex-col h-full bg-[#0d0d0d] border-l border-white/10 overflow-y-auto custom-scrollbar">
      {/* Tabs */}
      <div className="flex border-b border-white/5">
        <button 
          onClick={() => setActiveTab('script')}
          className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'script' ? 'text-purple-400 border-b-2 border-purple-500' : 'text-gray-500 hover:text-gray-300'}`}
        >
          Editor
        </button>
        <button 
          onClick={() => setActiveTab('studio')}
          className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'studio' ? 'text-purple-400 border-b-2 border-purple-500' : 'text-gray-500 hover:text-gray-300'}`}
        >
          Actor Studio
        </button>
      </div>

      <div className="p-6 space-y-8">
        {activeTab === 'script' ? (
          <>
            {/* Script Section */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold uppercase text-gray-400 tracking-wider">Video Script</label>
                <button 
                  onClick={onOptimize}
                  disabled={!script || isOptimizing || isWorking}
                  className="text-[10px] bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 font-bold py-1 px-3 rounded-full border border-purple-500/30 transition-all disabled:opacity-50"
                >
                  {isOptimizing ? 'Optimizing...' : '✨ Optimize Script'}
                </button>
              </div>
              <textarea
                value={script}
                onChange={(e) => setScript(e.target.value)}
                placeholder="E.g. Hey everyone! Check out this amazing new app called VividAI..."
                className="w-full h-48 bg-neutral-900 border border-white/10 rounded-xl p-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500 resize-none placeholder:text-gray-600 transition-all"
                disabled={isWorking}
              />
              <div className="flex justify-between text-[10px] text-gray-500">
                <span>{script.length} / 1000 characters</span>
                <span>Est. duration: {Math.ceil(script.length / 15)}s</span>
              </div>
            </div>

            {/* Configuration Section */}
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-gray-400 tracking-wider">Language</label>
                <select 
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full bg-neutral-900 border border-white/10 rounded-lg p-3 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 appearance-none cursor-pointer"
                  disabled={isWorking}
                >
                  {LANGUAGES.map(lang => <option key={lang} value={lang}>{lang}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-gray-400 tracking-wider">Voice Tone</label>
                <div className="grid grid-cols-2 gap-2">
                  {TONES.map(t => (
                    <button
                      key={t}
                      onClick={() => setTone(t as VoiceTone)}
                      disabled={isWorking}
                      className={`p-2.5 rounded-lg border text-xs font-medium transition-all ${
                        tone === t 
                          ? 'bg-purple-500/10 border-purple-500 text-purple-400' 
                          : 'bg-neutral-900 border-white/10 text-gray-400 hover:border-white/20'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-gray-400 tracking-wider">Aspect Ratio</label>
                <div className="flex gap-2">
                  {RATIOS.map(r => (
                    <button
                      key={r}
                      onClick={() => setRatio(r as AspectRatio)}
                      disabled={isWorking}
                      className={`flex-1 p-3 rounded-lg border text-xs font-medium transition-all flex flex-col items-center gap-1 ${
                        ratio === r 
                          ? 'bg-purple-500/10 border-purple-500 text-purple-400' 
                          : 'bg-neutral-900 border-white/10 text-gray-400 hover:border-white/20'
                      }`}
                    >
                      <div className={`border-2 border-current rounded-sm ${
                        r === '9:16' ? 'w-3 h-5' : (r === '16:9' ? 'w-5 h-3' : 'w-4 h-4')
                      }`}></div>
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-6">
            <div className="p-4 bg-purple-500/10 rounded-xl border border-purple-500/20 text-xs text-purple-300">
               Use the Actor Studio to customize the appearance of your chosen model.
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-gray-400 tracking-wider">Facial Features</label>
              <input 
                type="text"
                placeholder="E.g. Add glasses, change hair color to blonde..."
                value={custConfig.facialFeatures}
                onChange={(e) => setCustConfig(prev => ({...prev, facialFeatures: e.target.value}))}
                className="w-full bg-neutral-900 border border-white/10 rounded-lg p-3 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
                disabled={isWorking}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-gray-400 tracking-wider">Clothing & Style</label>
              <input 
                type="text"
                placeholder="E.g. Wear a red hoodie, business suit..."
                value={custConfig.clothing}
                onChange={(e) => setCustConfig(prev => ({...prev, clothing: e.target.value}))}
                className="w-full bg-neutral-900 border border-white/10 rounded-lg p-3 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
                disabled={isWorking}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-gray-400 tracking-wider">Background Environment</label>
              <input 
                type="text"
                placeholder="E.g. Modern office, coffee shop, beach..."
                value={custConfig.background}
                onChange={(e) => setCustConfig(prev => ({...prev, background: e.target.value}))}
                className="w-full bg-neutral-900 border border-white/10 rounded-lg p-3 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
                disabled={isWorking}
              />
            </div>

            <button 
              onClick={() => onCustomizeActor(custConfig)}
              disabled={isWorking || (!custConfig.facialFeatures && !custConfig.clothing && !custConfig.background)}
              className="w-full py-3 rounded-lg bg-purple-500 text-white font-bold text-xs uppercase tracking-widest hover:bg-purple-600 transition-colors disabled:opacity-50"
            >
              {generationStatus === GenerationStatus.CUSTOMIZING_ACTOR ? 'Customizing...' : 'Apply Modifications'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RightPanel;
