import { useState, useEffect, useCallback, useRef } from 'react';
import { Track, Playlist, RepeatMode } from '../types';

export const useMusicPlayer = (playlists: Playlist[], queue: Track[], setQueue: React.Dispatch<React.SetStateAction<Track[]>>) => {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [currentPlaylist, setCurrentPlaylist] = useState<Playlist | null>(null);
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.75);
  const [duration, setDuration] = useState<number>(0);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  const [audio] = useState(() => new Audio());

  const playNextRef = useRef<() => void>(() => {});

  const getDurationInSeconds = useCallback((durationStr: string): number => {
    const parts = durationStr.split(':').map(Number);
    if (parts.length === 2) {
      return parts[0] * 60 + parts[1];
    }
    return 0;
  }, []);

  const playTrack = useCallback((track: Track, playlist: Playlist, trackIndex: number) => {
    setCurrentTrack(track);
    setCurrentPlaylist(playlist);
    setCurrentTrackIndex(trackIndex);
    setIsPlaying(true);
    setProgress(0);
    
    if (track.source === 'local' && track.url) {
      if (audio.src !== track.url) {
        audio.src = track.url;
      }
    } else {
      setDuration(getDurationInSeconds(track.duration));
      audio.pause();
      audio.src = '';
    }
  }, [audio, getDurationInSeconds]);
  
  const seek = useCallback((newProgress: number) => {
    setProgress(newProgress);
    if (currentTrack?.source === 'local') {
        audio.currentTime = newProgress;
    }
  }, [audio, currentTrack]);

  const toggleRepeatMode = useCallback(() => {
    setRepeatMode(prev => {
        if (prev === 'off') return 'playlist';
        if (prev === 'playlist') return 'song';
        return 'off';
    });
  }, []);

  const playNext = useCallback(() => {
    if (repeatMode === 'song' && currentTrack) {
        seek(0);
        if(!isPlaying) setIsPlaying(true);
        return;
    }

    if (queue.length > 0) {
        const nextTrack = queue[0];
        setQueue(prev => prev.slice(1));
        
        let foundPlaylist: Playlist | null = null;
        let foundIndex = -1;

        for (const p of playlists) {
            const idx = p.tracks.findIndex(t => t.title === nextTrack.title && t.artist === nextTrack.artist && t.url === nextTrack.url);
            if (idx > -1) {
                foundPlaylist = p;
                foundIndex = idx;
                break;
            }
        }
        
        if (foundPlaylist && foundIndex !== -1) {
            playTrack(nextTrack, foundPlaylist, foundIndex);
        }
        return;
    }

    if (!currentPlaylist || currentTrackIndex === -1) return;
    
    const isLastTrack = currentTrackIndex >= currentPlaylist.tracks.length - 1;

    if (isLastTrack) {
        if (repeatMode === 'playlist') {
            playTrack(currentPlaylist.tracks[0], currentPlaylist, 0);
        } else { // repeatMode is 'off'
            setIsPlaying(false);
            setProgress(duration);
        }
    } else {
        const nextTrackIndex = currentTrackIndex + 1;
        playTrack(currentPlaylist.tracks[nextTrackIndex], currentPlaylist, nextTrackIndex);
    }
  }, [currentPlaylist, currentTrackIndex, playTrack, repeatMode, currentTrack, seek, isPlaying, queue, setQueue, playlists, duration]);
  
  playNextRef.current = playNext;

  useEffect(() => {
    const handleTimeUpdate = () => setProgress(audio.currentTime);
    const handleLoadedMetadata = () => setDuration(audio.duration);
    const handleEnded = () => playNextRef.current();

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    
    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [audio]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isPlaying && currentTrack && currentTrack.source === 'gemini') {
      const durationInSeconds = getDurationInSeconds(currentTrack.duration);
      interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= durationInSeconds) {
            playNextRef.current();
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentTrack, getDurationInSeconds]);
  
  useEffect(() => {
    if (isPlaying && currentTrack?.source === 'local') {
      audio.play().catch(e => console.error("Error playing audio:", e));
    } else {
      audio.pause();
    }
  }, [isPlaying, currentTrack, audio]);

  useEffect(() => {
    audio.volume = volume;
  }, [volume, audio]);

  const togglePlayPause = useCallback(() => {
    if (currentTrack) {
      setIsPlaying(prev => !prev);
    } else if (playlists.length > 0 && playlists[0].tracks.length > 0) {
      playTrack(playlists[0].tracks[0], playlists[0], 0);
    }
  }, [currentTrack, playlists, playTrack]);
  
  const playPrevious = useCallback(() => {
    if (!currentPlaylist || currentTrackIndex === -1) return;
    const prevTrackIndex = (currentTrackIndex - 1 + currentPlaylist.tracks.length) % currentPlaylist.tracks.length;
    playTrack(currentPlaylist.tracks[prevTrackIndex], currentPlaylist, prevTrackIndex);
  }, [currentPlaylist, currentTrackIndex, playTrack]);
  
  return {
    currentTrack,
    currentPlaylist,
    isPlaying,
    progress,
    volume,
    duration,
    repeatMode,
    playTrack,
    togglePlayPause,
    playNext,
    playPrevious,
    seek,
    setVolume,
    toggleRepeatMode,
  };
};
