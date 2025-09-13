
import React, { useState, useEffect } from 'react';
import { Playlist, Track } from '../types';
import ClockIcon from './icons/ClockIcon';
import ShareIcon from './icons/ShareIcon';
import PlusIcon from './icons/PlusIcon';
import PencilIcon from './icons/PencilIcon';
import TrashIcon from './icons/TrashIcon';

interface MainContentProps {
  playlist: Playlist | null;
  currentTrack: Track | null;
  onPlayTrack: (track: Track, playlist: Playlist, trackIndex: number) => void;
  isLoading: boolean;
  isPlaying: boolean;
  searchTerm: string;
  onAddToQueue: (track: Track) => void;
  onPlayNext: (track: Track) => void;
  onShare: () => void;
  onUpdatePlaylist: (originalName: string, newDetails: { name: string; description: string }) => void;
  onRemoveTrack: (playlistName: string, track: Track) => void;
}

const MainContent: React.FC<MainContentProps> = ({ playlist, currentTrack, onPlayTrack, isLoading, isPlaying, searchTerm, onAddToQueue, onPlayNext, onShare, onUpdatePlaylist, onRemoveTrack }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [editedDescription, setEditedDescription] = useState('');

  useEffect(() => {
    if (playlist) {
      setEditedName(playlist.name);
      setEditedDescription(playlist.description);
    }
  }, [playlist]);
  
  const TrackRow: React.FC<{ track: Track; index: number }> = ({ track, index }) => {
    const isCurrent = currentTrack?.title === track.title && currentTrack?.artist === track.artist && currentTrack?.url === track.url;
    
    const handleClick = () => {
        if (!playlist) return;
        const originalIndex = playlist.tracks.findIndex(t => t === track);
        if (originalIndex !== -1) {
            onPlayTrack(track, playlist, originalIndex);
        }
    }

    return (
        <div className="grid grid-cols-[20px_1fr_2fr_50px_120px] items-center gap-4 p-2 rounded-md text-zinc-400 hover:bg-zinc-800/50 group">
          <div className="flex items-center justify-center" onClick={handleClick} style={{cursor: 'pointer'}}>
            {isCurrent && isPlaying ? (
                 <i className="fa fa-volume-up text-green-500"></i>
            ) : (
                <>
                    <span className="group-hover:hidden">{index + 1}</span>
                    <i className="fa fa-play text-white hidden group-hover:block"></i>
                </>
            )}
          </div>
          <div>
            <p className={`${isCurrent ? 'text-green-500' : 'text-white'} font-medium truncate`}>{track.title}</p>
            <p className="text-sm truncate">{track.artist}</p>
          </div>
          <p className="truncate">{track.album}</p>
          <p className="text-right">{track.duration}</p>
          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button title="Remove from playlist" onClick={() => playlist && onRemoveTrack(playlist.name, track)} className="hover:text-white">
                  <TrashIcon className="w-4 h-4" />
              </button>
              <button title="Play Next" onClick={() => onPlayNext(track)} className="hover:text-white">
                  <i className="fas fa-level-up-alt fa-rotate-90"></i>
              </button>
              <button title="Add to Queue" onClick={() => onAddToQueue(track)} className="hover:text-white">
                  <PlusIcon className="w-4 h-4" />
              </button>
          </div>
        </div>
    );
  };

  const handleSaveEdit = () => {
    if (playlist && (editedName.trim() !== playlist.name || editedDescription.trim() !== playlist.description)) {
        onUpdatePlaylist(playlist.name, { name: editedName.trim(), description: editedDescription.trim() });
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    if (playlist) {
      setEditedName(playlist.name);
      setEditedDescription(playlist.description);
    }
    setIsEditing(false);
  };
  
  
  if (isLoading) {
      return (
          <main className="flex-1 bg-zinc-900 rounded-lg p-6 overflow-y-auto animate-pulse">
                <div className="flex items-end gap-6 mb-8">
                    <div className="w-48 h-48 bg-zinc-800 shadow-lg rounded-md"></div>
                    <div className="flex-1 space-y-4">
                         <div className="h-4 bg-zinc-800 rounded w-1/4"></div>
                         <div className="h-12 bg-zinc-800 rounded w-3/4"></div>
                         <div className="h-4 bg-zinc-800 rounded w-1/2"></div>
                    </div>
                </div>
                <div className="space-y-2">
                    {Array.from({ length: 10 }).map((_, i) => (
                        <div key={i} className="h-14 bg-zinc-800/50 rounded-md"></div>
                    ))}
                </div>
          </main>
      )
  }

  if (!playlist) {
    return (
      <main className="flex-1 bg-gradient-to-b from-zinc-800 to-zinc-900 rounded-lg p-6 flex items-center justify-center">
        <div className="text-center">
            <h2 className="text-3xl font-bold text-white mb-2">Select a playlist</h2>
            <p className="text-zinc-400">Choose a playlist from the sidebar to start listening.</p>
        </div>
      </main>
    );
  }

  const filteredTracks = playlist.tracks.filter(t => 
    searchTerm === '' ||
    t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.artist.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.album.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="flex-1 bg-gradient-to-b from-zinc-800 to-zinc-900 rounded-lg p-6 overflow-y-auto group/main">
      <div className="flex items-end gap-6 mb-8">
        <img src={playlist.coverUrl} alt={playlist.name} className="w-48 h-48 shadow-lg rounded-md" />
        {isEditing ? (
            <div className="flex flex-col gap-2 flex-1">
                 <input 
                    type="text"
                    value={editedName}
                    onChange={(e) => setEditedName(e.target.value)}
                    className="bg-zinc-700 text-white p-2 text-6xl font-extrabold rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                 />
                 <textarea 
                    value={editedDescription}
                    onChange={(e) => setEditedDescription(e.target.value)}
                    className="bg-zinc-700 text-zinc-300 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    rows={2}
                 />
                 <div className="flex gap-2 mt-2">
                    <button onClick={handleSaveEdit} className="bg-green-600 px-4 py-1 rounded hover:bg-green-500">Save</button>
                    <button onClick={handleCancelEdit} className="bg-zinc-600 px-4 py-1 rounded hover:bg-zinc-500">Cancel</button>
                 </div>
            </div>
        ) : (
            <div className="flex flex-col">
                <p className="text-sm font-bold text-white">Playlist</p>
                <div className="flex items-center gap-4">
                    <h1 className="text-6xl font-extrabold text-white">{playlist.name}</h1>
                    <button 
                        onClick={() => setIsEditing(true)} 
                        className="text-zinc-400 hover:text-white opacity-0 group-hover/main:opacity-100 transition-opacity"
                        title="Edit playlist details"
                        aria-label="Edit playlist details"
                    >
                        <PencilIcon className="w-6 h-6"/>
                    </button>
                </div>
                <p className="text-zinc-300 mt-2">{playlist.description}</p>
            </div>
        )}
      </div>
      
      <div>
        <div className="flex items-center gap-4 mb-4">
             <button onClick={onShare} className="text-zinc-400 hover:text-white transition-colors" title="Share Playlist">
                <ShareIcon className="w-6 h-6"/>
             </button>
        </div>

        <div className="grid grid-cols-[20px_1fr_2fr_50px_120px] items-center gap-4 p-2 border-b border-zinc-700 text-zinc-400 uppercase text-xs font-semibold">
            <span className="text-center">#</span>
            <span>Title</span>
            <span>Album</span>
            <span className="text-right"><ClockIcon className="w-4 h-4 inline-block" /></span>
            <span></span>
        </div>
        <div className="mt-4">
            {filteredTracks.map((track, index) => (
                <TrackRow key={`${track.title}-${track.artist}-${index}`} track={track} index={index} />
            ))}
        </div>
      </div>
    </main>
  );
};

export default MainContent;
