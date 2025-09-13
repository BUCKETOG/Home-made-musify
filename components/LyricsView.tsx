import React from 'react';
import { Track } from '../types';
import XIcon from './icons/XIcon';

interface LyricsViewProps {
  currentTrack: Track | null;
  lyrics: string;
  isLoading: boolean;
  onClose: () => void;
}

const LyricsView: React.FC<LyricsViewProps> = ({ currentTrack, lyrics, isLoading, onClose }) => {
  if (!currentTrack) return null;

  return (
    <div className="fixed inset-0 bg-zinc-800 bg-opacity-90 backdrop-blur-lg z-50 flex flex-col p-8">
      <div className="flex-shrink-0 flex justify-between items-start">
        <div className="flex items-center gap-4">
            <img src={currentTrack.cover || `https://picsum.photos/seed/${currentTrack.album}/80/80`} alt={currentTrack.album} className="w-20 h-20 rounded-md object-cover" />
            <div>
                <h2 className="text-3xl font-bold text-white">{currentTrack.title}</h2>
                <p className="text-xl text-zinc-300">{currentTrack.artist}</p>
            </div>
        </div>
        <button onClick={onClose} className="text-zinc-400 hover:text-white"><XIcon className="w-8 h-8"/></button>
      </div>

      <div className="flex-grow overflow-y-auto mt-8 text-center">
        {isLoading ? (
            <div className="space-y-4 animate-pulse">
                {Array.from({length: 10}).map((_, i) => (
                    <div key={i} className="h-6 bg-zinc-700 rounded w-1/2 mx-auto"></div>
                ))}
            </div>
        ) : (
            <p className="text-3xl text-zinc-200 whitespace-pre-wrap leading-relaxed">
                {lyrics}
            </p>
        )}
      </div>
    </div>
  );
};

export default LyricsView;
