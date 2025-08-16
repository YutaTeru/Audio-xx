
import React, { useState, useEffect, useRef } from 'react';
import { getAudioFiles } from './services/supabase';
import type { AudioFile } from './types';
import Header from './components/Header';
import AudioList from './components/AudioList';
import Player from './components/Player';
import { RefreshIcon } from './components/icons/RefreshIcon';
import TitleScreen from './components/TitleScreen';
import FileViewer from './components/FileViewer';
import { BackArrowIcon } from './components/icons/BackArrowIcon';
import AudioFolderSelection from './components/AudioFolderSelection';

const App: React.FC = () => {
  const [view, setView] = useState<'title' | 'audioFolders' | 'playlist' | 'files'>('title');
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [audioFiles, setAudioFiles] = useState<AudioFile[]>([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [duration, setDuration] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [loopStart, setLoopStart] = useState<number | null>(null);
  const [loopEnd, setLoopEnd] = useState<number | null>(null);
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [isPlayerMinimized, setIsPlayerMinimized] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement>(null);

  // Auto-minimize player when not on playlist view
  useEffect(() => {
    if (view !== 'playlist' && currentTrackIndex !== null) {
      setIsPlayerMinimized(true);
    } else if (view === 'playlist') {
      setIsPlayerMinimized(false);
    }
  }, [view, currentTrackIndex]);

  const fetchAudioFiles = async (folder: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const files = await getAudioFiles(folder);
      setAudioFiles(files);
    } catch (err) {
      setError(`Failed to load audio files from "English Audio ${folder}".`);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (view === 'playlist' && selectedFolder) {
        fetchAudioFiles(selectedFolder);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, selectedFolder]);

  // Combined effect to manage audio playback state
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (currentTrackIndex === null || !audioFiles[currentTrackIndex]) {
      return;
    }

    const currentTrack = audioFiles[currentTrackIndex];
    const newSrc = currentTrack.publicURL;
    const isNewTrack = audio.src !== newSrc;

    // Load new track if src is different
    if (isNewTrack) {
      audio.src = newSrc;
      audio.load();
    }
    
    // Sync playback rate
    if (audio.playbackRate !== playbackRate) {
      audio.playbackRate = playbackRate;
    }

    // Sync play/pause state
    if (isPlaying) {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.error("Audio play failed:", error);
          if (isNewTrack) setIsPlaying(false);
        });
      }
    } else {
      audio.pause();
    }
  }, [currentTrackIndex, audioFiles, isPlaying, playbackRate]);
  
  const handleFolderSelect = (folder: string) => {
    setSelectedFolder(folder);
    setCurrentTrackIndex(null);
    setIsPlaying(false);
    setAudioFiles([]);
    setView('playlist');
  };

  const handlePlayPause = () => {
    if (currentTrackIndex === null && audioFiles.length > 0) {
      setCurrentTrackIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying(prev => !prev);
    }
  };
  
  const handleTrackSelect = (index: number) => {
    setLoopStart(null);
    setLoopEnd(null);
    if (index === currentTrackIndex) {
      handlePlayPause();
    } else {
      setCurrentTrackIndex(index);
      setIsPlaying(true);
    }
  };
  
  const onLoadedMetadata = () => {
    if (audioRef.current) {
        setDuration(audioRef.current.duration);
    }
  };

  const onTimeUpdate = () => {
     if (audioRef.current) {
        const newTime = audioRef.current.currentTime;
        if (isPlaying && loopStart !== null && loopEnd !== null && newTime >= loopEnd) {
            audioRef.current.currentTime = loopStart;
            setCurrentTime(loopStart);
        } else {
            setCurrentTime(newTime);
        }
     }
  };

  const onTrackEnded = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (loopStart !== null && loopEnd !== null) return;

    if (currentTrackIndex !== null && currentTrackIndex < audioFiles.length - 1) {
      setCurrentTrackIndex(currentTrackIndex + 1);
    } else {
      setIsPlaying(false);
      audio.currentTime = 0;
      setCurrentTime(0);
    }
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
        audioRef.current.currentTime = Number(e.target.value);
        setCurrentTime(Number(e.target.value));
    }
  };
  
  const handleSeek = (seconds: number) => {
    if (audioRef.current) {
        const newTime = audioRef.current.currentTime + seconds;
        audioRef.current.currentTime = Math.max(0, Math.min(duration, newTime));
        setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleSetLoopStart = () => {
    if (!audioRef.current) return;
    const newStart = audioRef.current.currentTime;
    setLoopStart(newStart);
    if (loopEnd !== null && newStart >= loopEnd) {
      setLoopEnd(null);
    }
  };

  const handleSetLoopEnd = () => {
    if (!audioRef.current) return;
    const newEnd = audioRef.current.currentTime;
    if (loopStart !== null && newEnd > loopStart) {
      setLoopEnd(newEnd);
    }
  };

  const handleClearLoop = () => {
      setLoopStart(null);
      setLoopEnd(null);
  };

  const handleChangePlaybackRate = (newRate: number) => {
    // Clamp the rate between 0.5 and 2.0
    const clampedRate = Math.max(0.5, Math.min(2.0, newRate));
    setPlaybackRate(clampedRate);
  };

  const currentTrack = currentTrackIndex !== null ? audioFiles[currentTrackIndex] : null;
  const showInitialLoader = isLoading && audioFiles.length === 0;
  
  const renderContent = () => {
    switch (view) {
      case 'title':
        return <TitleScreen onSelectAudio={() => setView('audioFolders')} onSelectFiles={() => setView('files')} />;
      case 'audioFolders':
        return <AudioFolderSelection onSelectFolder={handleFolderSelect} onBackToTitle={() => setView('title')} />;
      case 'files':
        return <FileViewer onBackToTitle={() => setView('title')} onGoToAudio={() => setView('audioFolders')} />;
      case 'playlist':
        return (
          <>
            <Header />
            <main className="flex-grow container mx-auto p-4 md:p-6 lg:p-8 flex flex-col">
              {showInitialLoader && (
                <div className="flex-grow flex items-center justify-center">
                  <div className="flex items-center gap-3">
                    <svg className="animate-spin h-8 w-8 text-violet-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span className="text-lg text-slate-400">Loading Tracks...</span>
                  </div>
                </div>
              )}
              {error && (
                 <div className="flex-grow flex items-center justify-center">
                  <div className="bg-red-900/50 border border-red-700 text-red-300 p-6 rounded-lg text-center">
                    <h3 className="font-bold text-xl mb-2">An Error Occurred</h3>
                    <p>{error}</p>
                  </div>
                </div>
              )}
              {!showInitialLoader && !error && (
                <div className="flex-grow space-y-4">
                  <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => setView('audioFolders')} 
                          className="p-2 rounded-full text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors"
                          aria-label="Back to Folder Selection"
                        >
                            <BackArrowIcon className="w-6 h-6" />
                        </button>
                        <h2 className="text-2xl font-bold text-slate-100 truncate">{selectedFolder ? `English Audio ${selectedFolder}` : 'Playlist'}</h2>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                            onClick={() => setView('files')}
                            className="bg-slate-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-opacity-75 transition-colors text-sm"
                        >
                            Filesに行く
                        </button>
                        <button
                            onClick={() => selectedFolder && fetchAudioFiles(selectedFolder)}
                            disabled={isLoading}
                            className="p-2 rounded-full text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            aria-label="Refresh playlist"
                        >
                            <RefreshIcon className={`w-6 h-6 ${isLoading ? 'animate-spin' : ''}`} />
                        </button>
                      </div>
                  </div>
                  <AudioList 
                    files={audioFiles}
                    currentTrackIndex={currentTrackIndex}
                    isPlaying={isPlaying}
                    onTrackSelect={handleTrackSelect}
                  />
                </div>
              )}
            </main>
          </>
        );
      default:
        return null;
    }
  };

  const playerSpaceClass = !currentTrack
    ? ''
    : isPlayerMinimized
    ? 'pb-16' // For mini-player
    : 'pb-[230px] md:pb-40'; // For full player

  return (
    <div className="h-screen bg-slate-900 text-slate-300 flex flex-col">
      <audio
          ref={audioRef}
          onLoadedMetadata={onLoadedMetadata}
          onTimeUpdate={onTimeUpdate}
          onEnded={onTrackEnded}
          className="hidden"
      />
      
      <div className={`flex-grow min-h-0 flex flex-col transition-all duration-300 ${playerSpaceClass}`}>
        {renderContent()}
      </div>

      {currentTrack && <Player 
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        duration={duration}
        currentTime={currentTime}
        loopStart={loopStart}
        loopEnd={loopEnd}
        playbackRate={playbackRate}
        isMinimized={isPlayerMinimized}
        onPlayPause={handlePlayPause}
        onProgressChange={handleProgressChange}
        onSeek={handleSeek}
        onSetLoopStart={handleSetLoopStart}
        onSetLoopEnd={handleSetLoopEnd}
        onClearLoop={handleClearLoop}
        onChangePlaybackRate={handleChangePlaybackRate}
        onToggleMinimize={() => setIsPlayerMinimized(p => !p)}
      />}
    </div>
  );
};

export default App;
