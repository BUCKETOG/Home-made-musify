import React, { useRef } from 'react';
import HomeIcon from './icons/HomeIcon';
import SearchIcon from './icons/SearchIcon';
import LibraryIcon from './icons/LibraryIcon';
import PlusIcon from './icons/PlusIcon';
import ShieldCheckIcon from './icons/ShieldCheckIcon';
import LinkIcon from './icons/LinkIcon';
import { Playlist } from '../types';

interface SidebarProps {
  playlists: Playlist[];
  onSelectPlaylist: (playlist: Playlist) => void;
  isLoading: boolean;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onAddSongs: (files: FileList | null) => void;
  onAddFromUrl: () => void;
  activeView: 'playlist' | 'search';
  onSetView: (view: 'playlist' | 'search') => void;
}

const NavItem: React.FC<{ icon: React.ReactNode; label: string; active?: boolean; onClick?: () => void }> = ({ icon, label, active, onClick }) => (
  <a href="#" onClick={(e) => { e.preventDefault(); onClick?.(); }} className={`flex items-center gap-4 px-6 py-2 rounded-md transition-colors ${active ? 'text-white' : 'text-zinc-400 hover:text-white'}`}>
    {icon}
    <span className="font-bold">{label}</span>
  </a>
);

const Sidebar: React.FC<SidebarProps> = ({ playlists, onSelectPlaylist, isLoading, searchTerm, onSearchChange, onAddSongs, onAddFromUrl, activeView, onSetView }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddClick = () => {
    fileInputRef.current?.click();
  };

  const filteredPlaylists = playlists.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <aside className="w-80 bg-black p-2 flex flex-col">
      <div className="bg-zinc-900 rounded-lg p-2 space-y-2">
        <NavItem icon={<HomeIcon />} label="Home" active={activeView === 'playlist'} onClick={() => onSetView('playlist')} />
        <NavItem icon={<SearchIcon />} label="Search" active={activeView === 'search'} onClick={() => onSetView('search')} />
      </div>
      <div className="bg-zinc-900 rounded-lg mt-2 flex-grow flex flex-col">
        <div className="p-4 flex justify-between items-center">
          <div className="flex items-center gap-4 text-zinc-400">
            <LibraryIcon />
            <span className="font-bold">Your Library</span>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={onAddFromUrl} className="text-zinc-400 hover:text-white transition-colors" aria-label="Add song from URL">
              <LinkIcon className="w-5 h-5" />
            </button>
            <button onClick={handleAddClick} className="text-zinc-400 hover:text-white transition-colors" aria-label="Add songs from files">
              <PlusIcon className="w-5 h-5" />
            </button>
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            multiple 
            accept="audio/*"
            onChange={(e) => {
                onAddSongs(e.target.files);
                e.target.value = ''; // Reset input to allow re-uploading same file
            }}
          />
        </div>
        <div className="px-2 pb-2">
            <div className="relative text-zinc-400 focus-within:text-white">
                <SearchIcon className="absolute top-1/2 -translate-y-1/2 left-3 w-4 h-4 pointer-events-none" />
                <input 
                  type="text" 
                  placeholder="Filter playlists..." 
                  className="bg-zinc-800 text-sm rounded-md py-1.5 pl-9 pr-4 w-full focus:outline-none focus:ring-1 focus:ring-green-500"
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                />
            </div>
        </div>

        <div className="flex-grow overflow-y-auto px-2 pb-2">
            {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-3 p-2 animate-pulse">
                        <div className="w-12 h-12 bg-zinc-800 rounded"></div>
                        <div className="flex-1 space-y-2">
                            <div className="h-4 bg-zinc-800 rounded w-3/4"></div>
                            <div className="h-3 bg-zinc-800 rounded w-1/2"></div>
                        </div>
                    </div>
                ))
            ) : (
                filteredPlaylists.map((playlist) => (
                    <div
                        key={playlist.name}
                        onClick={() => {
                          onSetView('playlist');
                          onSelectPlaylist(playlist);
                        }}
                        className="flex items-center gap-3 p-2 rounded-md hover:bg-zinc-800 cursor-pointer transition-colors"
                    >
                        <img src={playlist.coverUrl} alt={playlist.name} className="w-12 h-12 rounded object-cover" />
                        <div>
                            <p className="text-white font-semibold truncate">{playlist.name}</p>
                            <p className="text-zinc-400 text-sm">Playlist</p>
                        </div>
                    </div>
                ))
            )}
        </div>
         <div className="mt-auto p-4">
            <div className="flex items-center gap-2 text-sm text-green-500">
                <ShieldCheckIcon className="w-5 h-5"/>
                <span>Ad-Free Listening</span>
            </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;