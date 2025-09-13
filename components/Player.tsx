import React, { useRef, useEffect } from 'react';
import { Track, RepeatMode } from '../types';
import RepeatIcon from './icons/RepeatIcon';
import LyricsIcon from './icons/LyricsIcon';
import QueueIcon from './icons/QueueIcon';

interface PlayerProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  progress: number;
  volume: number;
  duration: number;
  repeatMode: RepeatMode;
  isQueueVisible: boolean;
  togglePlayPause: () => void;
  playNext: () => void;
  playPrevious: () => void;
  seek: (value: number) => void;
  setVolume: (value: number) => void;
  toggleRepeatMode: () => void;
  onToggleQueue: () => void;
  onToggleLyrics: () => void;
}

const formatTime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};


const Player: React.FC<PlayerProps> = ({ 
    currentTrack, 
    isPlaying, 
    progress, 
    volume, 
    duration,
    repeatMode,
    isQueueVisible,
    togglePlayPause, 
    playNext, 
    playPrevious, 
    seek,
    setVolume,
    toggleRepeatMode,
    onToggleQueue,
    onToggleLyrics
}) => {
  const previousVolumeRef = useRef(volume);

  useEffect(() => {
    if (volume > 0) {
      previousVolumeRef.current = volume;
    }
  }, [volume]);

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      seek(Number(e.target.value));
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setVolume(Number(e.target.value));
  }

  const toggleMute = () => {
    if (volume > 0) {
      setVolume(0);
    } else {
      setVolume(previousVolumeRef.current > 0 ? previousVolumeRef.current : 0.5);
    }
  };

  const getVolumeIcon = () => {
    if (volume === 0) {
      return "fas fa-volume-mute";
    }
    if (volume < 0.5) {
      return "fas fa-volume-down";
    }
    return "fas fa-volume-up";
  };
    
  return (
    <footer className="bg-zinc-900 border-t border-zinc-800 p-4 text-white">
      <div className="grid grid-cols-3 items-center">
        <div className="flex items-center gap-4">
          {currentTrack ? (
            <>
              <img src={currentTrack.cover || `https://picsum.photos/seed/${currentTrack.album}/64/64`} alt="Album Art" className="w-14 h-14 rounded-md object-cover bg-zinc-800" />
              <div>
                <p className="font-semibold">{currentTrack.title}</p>
                <p className="text-sm text-zinc-400">{currentTrack.artist}</p>
              </div>
            </>
          ) : (
            <div className="w-14 h-14 bg-zinc-800 rounded-md"></div>
          )}
        </div>

        <div className="flex flex-col items-center justify-center">
          <div className="flex items-center gap-6">
            <button className="text-zinc-400 hover:text-white transition-colors" title="Shuffle (not implemented)">
                <i className="fas fa-random fa-lg"></i>
            </button>
            <button onClick={playPrevious} className="text-zinc-400 hover:text-white transition-colors">
              <i className="fas fa-step-backward fa-lg"></i>
            </button>
            <button onClick={togglePlayPause} className="bg-white text-black w-10 h-10 rounded-full flex items-center justify-center hover:scale-105 transition-transform">
              <i className={`fas ${isPlaying ? 'fa-pause' : 'fa-play'} fa-lg`}></i>
            </button>
            <button onClick={playNext} className="text-zinc-400 hover:text-white transition-colors">
              <i className="fas fa-step-forward fa-lg"></i>
            </button>
            <button onClick={toggleRepeatMode} className={`${repeatMode !== 'off' ? 'text-green-500' : 'text-zinc-400'} hover:text-white transition-colors`} title={`Repeat: ${repeatMode}`}>
                <RepeatIcon mode={repeatMode} className="w-5 h-5"/>
            </button>
          </div>
          <div className="flex items-center gap-2 w-full max-w-xl mt-2">
            <span className="text-xs text-zinc-400 w-10 text-center">{formatTime(progress)}</span>
            <input 
                type="range" 
                min="0" 
                max={duration || 0} 
                value={progress} 
                onChange={handleProgressChange}
                className="w-full h-1 bg-zinc-600 rounded-full appearance-none cursor-pointer accent-green-500"
            />
            <span className="text-xs text-zinc-400 w-10 text-center">{formatTime(duration)}</span>
          </div>
        </div>
        
        <div className="flex items-center justify-end gap-4">
            <button onClick={onToggleLyrics} className="text-zinc-400 hover:text-white transition-colors" title="Lyrics">
                <LyricsIcon className="w-5 h-5"/>
            </button>
            <button onClick={onToggleQueue} className={`${isQueueVisible ? 'text-green-500' : 'text-zinc-400'} hover:text-white transition-colors`} title="Queue">
                <QueueIcon className="w-5 h-5"/>
            </button>
            <button onClick={toggleMute} className="text-zinc-400 hover:text-white transition-colors w-6 text-center">
                <i className={getVolumeIcon()}></i>
            </button>
            <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.01" 
                value={volume} 
                onChange={handleVolumeChange}
                className="w-24 h-1 bg-zinc-600 rounded-full appearance-none cursor-pointer accent-white"
            />
        </div>
      </div>
    </footer>
  );
};

export default Player;
