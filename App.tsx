
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { VolumePanel } from './VolumePanel';
import { PermissionGate } from './PermissionGate';
import { VolumeType, VolumeState, SoundMode } from './types';
import { AUTO_HIDE_TIMEOUT } from './constants';
import { Volume2, Smartphone, Monitor, Info, Github, Layers, Settings } from 'lucide-react';

const INITIAL_VOLUMES: VolumeState = {
  [VolumeType.MEDIA]: 65,
  [VolumeType.CALL]: 80,
  [VolumeType.RING]: 100,
  [VolumeType.ALARM]: 40,
  [VolumeType.NOTIFICATION]: 50,
};

const App: React.FC = () => {
  const [volumes, setVolumes] = useState<VolumeState>(INITIAL_VOLUMES);
  const [soundMode, setSoundMode] = useState<SoundMode>(SoundMode.RING);
  const [isPanelVisible, setIsPanelVisible] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasPermissions, setHasPermissions] = useState(false);
  const autoHideTimer = useRef<number | null>(null);

  const resetAutoHideTimer = useCallback(() => {
    if (autoHideTimer.current) {
      window.clearTimeout(autoHideTimer.current);
    }
    autoHideTimer.current = window.setTimeout(() => {
      setIsPanelVisible(false);
      setIsExpanded(false);
    }, AUTO_HIDE_TIMEOUT);
  }, []);

  const handleVolumeChange = (type: VolumeType, value: number) => {
    setVolumes(prev => ({ ...prev, [type]: value }));
    resetAutoHideTimer();
    
    // Haptic feedback simulation
    if (value === 0 || value === 100) {
      document.body.classList.add('animate-pulse');
      setTimeout(() => document.body.classList.remove('animate-pulse'), 100);
    }
  };

  const handleModeChange = (mode: SoundMode) => {
    setSoundMode(mode);
    resetAutoHideTimer();
    
    // Sync volumes based on mode
    if (mode === SoundMode.SILENT) {
      setVolumes(prev => ({ ...prev, [VolumeType.RING]: 0, [VolumeType.NOTIFICATION]: 0 }));
    } else if (mode === SoundMode.VIBRATE) {
      setVolumes(prev => ({ ...prev, [VolumeType.RING]: 0, [VolumeType.NOTIFICATION]: 0 }));
    } else {
      setVolumes(prev => ({ ...prev, [VolumeType.RING]: 100, [VolumeType.NOTIFICATION]: 50 }));
    }
  };

  const triggerPanel = () => {
    setIsPanelVisible(true);
    resetAutoHideTimer();
  };

  const toggleExpand = () => {
    setIsExpanded(prev => !prev);
    resetAutoHideTimer();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!hasPermissions) return;
      if (e.key === 'ArrowUp') {
        triggerPanel();
        handleVolumeChange(VolumeType.MEDIA, Math.min(100, volumes[VolumeType.MEDIA] + 5));
      } else if (e.key === 'ArrowDown') {
        triggerPanel();
        handleVolumeChange(VolumeType.MEDIA, Math.max(0, volumes[VolumeType.MEDIA] - 5));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [volumes, hasPermissions]);

  if (!hasPermissions) {
    return <PermissionGate onPermissionsGranted={() => setHasPermissions(true)} />;
  }

  return (
    <div className="relative w-full h-screen bg-neutral-950 text-white overflow-hidden flex flex-col items-center justify-center animate-in fade-in duration-1000">
      {/* Background gradients */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-30">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-900 rounded-full blur-[150px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-900 rounded-full blur-[150px]" />
      </div>

      {/* Main UI */}
      <div className="z-10 text-center space-y-8 max-w-2xl px-8">
        <header className="space-y-4 animate-in fade-in zoom-in duration-700">
          <div className="inline-flex items-center justify-center p-5 bg-white/5 border border-white/10 rounded-[2.5rem] mb-4 shadow-xl">
            <Layers className="w-14 h-14 text-blue-500" />
          </div>
          <h1 className="text-6xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-neutral-500">
            DroidVol <span className="text-blue-500">Elite</span>
          </h1>
          <p className="text-xl text-neutral-400 font-medium leading-relaxed max-w-lg mx-auto">
            System permissions active. 
            Experience the seamless Android-style pop-up controller on your desktop.
          </p>
        </header>

        <div className="flex flex-wrap justify-center gap-6 pt-4">
          <button 
            onClick={triggerPanel}
            className="group relative px-10 py-5 bg-blue-600 hover:bg-blue-500 rounded-3xl font-bold text-lg transition-all hover:scale-105 active:scale-95 flex items-center gap-3 shadow-2xl shadow-blue-600/20"
          >
            <Volume2 className="w-6 h-6" />
            Pop Up Controller
          </button>
          
          <button 
            onClick={() => setHasPermissions(false)}
            className="px-10 py-5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-3xl font-bold text-lg transition-all flex items-center gap-3 backdrop-blur-sm"
          >
            <Settings className="w-6 h-6" />
            Re-check Permissions
          </button>
        </div>
      </div>

      {/* Floating Edge Trigger (The Pop-Up Toggle Handle) */}
      <div 
        onClick={triggerPanel}
        className={`fixed right-0 top-1/2 -translate-y-1/2 w-2 h-24 bg-blue-500/40 hover:bg-blue-500/80 cursor-pointer rounded-l-full transition-all duration-300 backdrop-blur-md border border-white/10 border-r-0 z-40 group hover:w-3
          ${isPanelVisible ? 'opacity-0 scale-y-50 translate-x-full' : 'opacity-100 scale-y-100 translate-x-0'}
        `}
      >
        <div className="absolute right-2 top-1/2 -translate-y-1/2 text-blue-300 opacity-0 group-hover:opacity-100 transition-opacity">
           <Volume2 className="w-4 h-4" />
        </div>
      </div>

      {/* Bottom Mock Navigation */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-12 px-10 py-4 bg-white/5 border border-white/10 rounded-full backdrop-blur-xl opacity-40 shadow-inner">
        <div className="w-3 h-3 bg-white/40 rounded-full" />
        <div className="w-12 h-2 bg-white/20 rounded-full" />
        <div className="w-3 h-3 bg-white/40 rounded-full rotate-45" />
      </div>

      {/* Primary Volume Pop-up Panel */}
      <VolumePanel 
        isVisible={isPanelVisible}
        isExpanded={isExpanded}
        volumes={volumes}
        soundMode={soundMode}
        onVolumeChange={handleVolumeChange}
        onModeChange={handleModeChange}
        onToggleExpand={toggleExpand}
        onClose={() => setIsPanelVisible(false)}
      />
    </div>
  );
};

export default App;
