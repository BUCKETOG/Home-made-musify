import React, { useState, useRef } from 'react';
import { Track } from '../types';
import XIcon from './icons/XIcon';

interface QueueViewProps {
  currentTrack: Track | null;
  queue: Track[];
  onClose: () => void;
  onReorder: (newQueue: Track[]) => void;
}

const QueueView: React.FC<QueueViewProps> = ({ currentTrack, queue, onClose, onReorder }) => {
  const [draggedItem, setDraggedItem] = useState<Track | null>(null);
  const dragNode = useRef<HTMLDivElement | null>(null);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, track: Track) => {
    setDraggedItem(track);
    dragNode.current = e.currentTarget;
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>, targetTrack: Track) => {
    if (draggedItem && draggedItem !== targetTrack) {
        const newQueue = [...queue];
        const draggedIndex = newQueue.findIndex(t => t.title === draggedItem.title && t.artist === draggedItem.artist && t.url === draggedItem.url);
        const targetIndex = newQueue.findIndex(t => t.title === targetTrack.title && t.artist === targetTrack.artist && t.url === targetTrack.url);
        
        if (draggedIndex > -1 && targetIndex > -1) {
            const [removed] = newQueue.splice(draggedIndex, 1);
            newQueue.splice(targetIndex, 0, removed);
            onReorder(newQueue);
        }
    }
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
    dragNode.current = null;
  };

  const QueueItem: React.FC<{track: Track, isDraggable: boolean}> = ({ track, isDraggable }) => (
    <div
      className="flex items-center gap-3 p-2 rounded-md hover:bg-zinc-700 cursor-grab"
      draggable={isDraggable}
      onDragStart={(e) => isDraggable && handleDragStart(e, track)}
      onDragEnter={(e) => isDraggable && handleDragEnter(e, track)}
      onDragOver={(e) => e.preventDefault()}
      onDragEnd={handleDragEnd}
    >
      <img src={track.cover || `https://picsum.photos/seed/${track.album}/48/48`} alt={track.album} className="w-10 h-10 rounded object-cover" />
      <div>
        <p className="text-white font-semibold truncate text-sm">{track.title}</p>
        <p className="text-zinc-400 text-xs">{track.artist}</p>
      </div>
    </div>
  );

  return (
    <aside className="w-96 bg-zinc-900 flex flex-col p-4 rounded-lg ml-2">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Queue</h2>
        <button onClick={onClose} className="text-zinc-400 hover:text-white"><XIcon/></button>
      </div>
      
      <div className="flex-grow overflow-y-auto">
        {currentTrack && (
          <div>
            <h3 className="text-zinc-400 font-semibold text-sm mb-2">Now Playing</h3>
            <QueueItem track={currentTrack} isDraggable={false} />
          </div>
        )}

        {queue.length > 0 && (
          <div className="mt-4">
            <h3 className="text-zinc-400 font-semibold text-sm mb-2">Next Up</h3>
            <div className="space-y-1">
              {queue.map((track, index) => (
                <QueueItem key={`${track.title}-${index}`} track={track} isDraggable={true} />
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default QueueView;
