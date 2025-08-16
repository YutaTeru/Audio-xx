import React from 'react';
import type { AudioFile } from '../types';
import { PlayIcon } from './icons/PlayIcon';
import { PauseIcon } from './icons/PauseIcon';
import { RewindIcon } from './icons/RewindIcon';
import { ForwardIcon } from './icons/ForwardIcon';
import { ChevronDownIcon } from './icons/ChevronDownIcon';
import { ChevronUpIcon } from './icons/ChevronUpIcon';

const formatTime = (timeInSeconds: number): string => {
  if (isNaN(timeInSeconds) || timeInSeconds < 0) return '00:00';
  const minutes = Math.floor(timeInSeconds / 60);
  const seconds = Math.floor(timeInSeconds % 60);
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

// Regex to remove any supported audio file extension
const audioExtensionRegex = /\.(mp3|wav|mp4|m4a|ogg|flac)$/i;

interface PlayerProps {
  currentTrack: AudioFile | null;
  isPlaying: boolean;
  duration: number;
  currentTime: number;
  loopStart: number | null;
  loopEnd: number | null;
  playbackRate: number;
  isMinimized: boolean;
  onPlayPause: () => void;
  onProgressChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSeek: (seconds: number) => void;
  onSetLoopStart: () => void;
  onSetLoopEnd: () => void;
  onClearLoop: () => void;
  onChangePlaybackRate: (newRate: number) => void;
  onToggleMinimize: () => void;
}

const Player: React.FC<PlayerProps> = ({ 
  currentTrack, 
  isPlaying, 
  duration, 
  currentTime,
  loopStart,
  loopEnd,
  playbackRate,
  isMinimized,
  onPlayPause, 
  onProgressChange,
  onSeek,
  onSetLoopStart,
  onSetLoopEnd,
  onClearLoop,
  onChangePlaybackRate,
  onToggleMinimize
}) => {
  if (!currentTrack) {
    return null;
  }

  if (isMinimized) {
    const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
    return (
        <footer className="bg-slate-800/80 backdrop-blur-md sticky bottom-0 border-t border-slate-700 p-2 shadow-2xl z-20">
            <div className="container mx-auto flex items-center gap-3">
                <div className="flex-shrink-0 w-10 h-10 bg-slate-700 rounded-md flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
                    </svg>
                </div>
                <div className="flex-grow min-w-0">
                    <p className="font-semibold text-sm text-slate-100 truncate">{decodeURIComponent(currentTrack.name).replace(audioExtensionRegex, '')}</p>
                    <div className="w-full bg-slate-600 rounded-full h-1 mt-1 cursor-pointer" onClick={(e) => {
                        if(duration > 0) {
                            const rect = e.currentTarget.getBoundingClientRect();
                            const clickX = e.clientX - rect.left;
                            const newTime = (clickX / rect.width) * duration;
                            onProgressChange({ target: { value: String(newTime) } } as React.ChangeEvent<HTMLInputElement>);
                        }
                    }}>
                        <div className="bg-violet-400 h-1 rounded-full" style={{ width: `${progressPercent}%` }}></div>
                    </div>
                </div>
                <div className="flex-shrink-0 flex items-center gap-1 pl-2">
                    <button onClick={onPlayPause} className="w-10 h-10 flex items-center justify-center rounded-full bg-violet-500/80 text-white hover:bg-violet-500 transition-colors">
                        {isPlaying ? <PauseIcon className="w-5 h-5"/> : <PlayIcon className="w-5 h-5"/>}
                    </button>
                    <button onClick={onToggleMinimize} className="p-2 rounded-full text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors" aria-label="Expand player">
                        <ChevronUpIcon className="w-6 h-6" />
                    </button>
                </div>
            </div>
        </footer>
    );
  }

  return (
    <footer className="bg-slate-800/80 backdrop-blur-md sticky bottom-0 border-t border-slate-700 p-4 shadow-2xl z-20">
        <div className="container mx-auto">
            <div className="flex flex-col md:flex-row md:items-center md:gap-6 relative">
                 <button
                    onClick={onToggleMinimize}
                    className="absolute -top-1 -right-2 p-2 text-slate-400 hover:text-slate-100 transition-colors hidden md:block"
                    aria-label="Minimize player"
                >
                    <ChevronDownIcon className="w-6 h-6" />
                </button>
                {/* Track info and main controls */}
                <div className="flex items-center gap-4 flex-grow min-w-0">
                     <div className="flex-shrink-0 w-12 h-12 bg-slate-700 rounded-md flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
                        </svg>
                     </div>
                     <div className="flex-grow flex flex-col justify-center min-w-0">
                        <p className="font-semibold text-slate-100 truncate">{decodeURIComponent(currentTrack.name).replace(audioExtensionRegex, '')}</p>
                        <p className="text-sm text-slate-400">Now Playing</p>
                     </div>
                     <div className="flex-shrink-0 flex items-center gap-1 sm:gap-2">
                        <button onClick={() => onSeek(-3)} className="p-2 rounded-full text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors" aria-label="Rewind 3 seconds">
                            <RewindIcon className="w-6 h-6" />
                        </button>
                        <button onClick={onPlayPause} className="w-14 h-14 flex items-center justify-center rounded-full bg-violet-500 text-white hover:bg-violet-600 transition-colors duration-200 shadow-lg">
                            {isPlaying ? <PauseIcon className="w-7 h-7"/> : <PlayIcon className="w-7 h-7"/>}
                        </button>
                        <button onClick={() => onSeek(3)} className="p-2 rounded-full text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors" aria-label="Forward 3 seconds">
                            <ForwardIcon className="w-6 h-6" />
                        </button>
                     </div>
                </div>
                
                {/* Progress Bar */}
                <div className="flex items-center gap-3 w-full mt-3 md:mt-0 md:flex-grow">
                    <span className="text-sm text-slate-400 font-mono w-12 text-right">{formatTime(currentTime)}</span>
                    <input
                        type="range"
                        value={currentTime}
                        max={duration || 0}
                        onChange={onProgressChange}
                        className="w-full h-1.5 bg-slate-600 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-violet-400"
                        step="0.01"
                        aria-label="Audio progress"
                    />
                    <span className="text-sm text-slate-400 font-mono w-12">{formatTime(duration)}</span>
                </div>
            </div>
            {/* A-B Loop & Speed Controls */}
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mt-4 border-t border-slate-700 pt-3 relative">
                 <button
                    onClick={onToggleMinimize}
                    className="absolute -top-12 right-0 p-2 text-slate-400 hover:text-slate-100 transition-colors md:hidden"
                    aria-label="Minimize player"
                >
                    <ChevronDownIcon className="w-6 h-6" />
                </button>
                {/* A-B Loop */}
                <div className="flex items-center gap-2 sm:gap-4">
                    <button
                        onClick={onSetLoopStart}
                        className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors ${loopStart !== null ? 'bg-violet-500 text-white' : 'bg-slate-700 hover:bg-slate-600 text-slate-300'}`}
                        aria-pressed={loopStart !== null}
                    >
                        Set A {loopStart !== null && `(${formatTime(loopStart)})`}
                    </button>
                    <button
                        onClick={onSetLoopEnd}
                        disabled={loopStart === null}
                        className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors ${loopEnd !== null ? 'bg-violet-500 text-white' : 'bg-slate-700 hover:bg-slate-600 text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed'}`}
                        aria-pressed={loopEnd !== null}
                    >
                        Set B {loopEnd !== null && `(${formatTime(loopEnd)})`}
                    </button>
                    {(loopStart !== null || loopEnd !== null) && (
                        <button onClick={onClearLoop} className="px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md bg-rose-800 hover:bg-rose-700 text-rose-100 transition-colors">
                            Clear Loop
                        </button>
                    )}
                </div>

                {/* Playback Speed */}
                <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Speed:</span>
                    <button
                       onClick={() => onChangePlaybackRate(playbackRate - 0.05)}
                       disabled={playbackRate <= 0.5}
                       className="w-8 h-8 flex items-center justify-center text-lg font-bold rounded-md bg-slate-700 hover:bg-slate-600 text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed"
                       aria-label="Decrease playback speed"
                    >
                       -
                    </button>
                    <span className="text-sm font-mono w-16 text-center text-slate-100 bg-slate-900/50 rounded-md py-1.5">{playbackRate.toFixed(2)}x</span>
                    <button
                       onClick={() => onChangePlaybackRate(playbackRate + 0.05)}
                       disabled={playbackRate >= 2.0}
                       className="w-8 h-8 flex items-center justify-center text-lg font-bold rounded-md bg-slate-700 hover:bg-slate-600 text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed"
                       aria-label="Increase playback speed"
                    >
                       +
                    </button>
                </div>
            </div>
        </div>
    </footer>
  );
};

export default Player;