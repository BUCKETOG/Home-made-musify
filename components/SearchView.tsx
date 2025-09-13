import React, { useState, useEffect, useCallback } from 'react';
import { Playlist, Track } from '../types';
import SearchIcon from './icons/SearchIcon';
import PlusIcon from './icons/PlusIcon';

interface SearchViewProps {
  onSearch: (query: string) => void;
  searchResults: Track[];
  isSearching: boolean;
  playlists: Playlist[];
  onPlayTrack: (track: Track) => void;
  onAddToQueue: (track: Track) => void;
  onAddToPlaylist: (track: Track, playlistName: string) => void;
}

const SearchResultRow: React.FC<{
    track: Track;
    index: number;
    playlists: Playlist[];
    onPlayTrack: (track: Track) => void;
    onAddToQueue: (track: Track) => void;
    onAddToPlaylist: (track: Track, playlistName: string) => void;
}> = ({ track, index, playlists, onPlayTrack, onAddToQueue, onAddToPlaylist }) => {
    return (
        <div className="grid grid-cols-[20px_1fr_2fr_50px_150px] items-center gap-4 p-2 rounded-md text-zinc-400 hover:bg-zinc-800/50 group">
            <div className="flex items-center justify-center">
                <span className="">{index + 1}</span>
            </div>
            <div>
                <p className="text-white font-medium truncate">{track.title}</p>
                <p className="text-sm truncate">{track.artist}</p>
            </div>
            <p className="truncate">{track.album}</p>
            <p className="text-right">{track.duration}</p>
            <div className="flex items-center justify-end gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <button title="Play" onClick={() => onPlayTrack(track)} className="hover:text-white">
                    <i className="fa fa-play"></i>
                </button>
                <div className="relative group/playlist">
                    <button title="Add to Playlist" className="hover:text-white">
                        <PlusIcon className="w-5 h-5" />
                    </button>
                    <div className="absolute z-10 bottom-full mb-2 right-0 w-48 bg-zinc-800 rounded-md shadow-lg p-1 hidden group-hover/playlist:block max-h-48 overflow-y-auto">
                        {playlists.map(p => (
                            <button key={p.name} onClick={() => onAddToPlaylist(track, p.name)} className="block w-full text-left px-3 py-1.5 text-sm text-zinc-300 hover:bg-zinc-700 rounded-sm truncate">
                                {p.name}
                            </button>
                        ))}
                    </div>
                </div>
                <button title="Add to Queue" onClick={() => onAddToQueue(track)} className="hover:text-white">
                     <i className="fas fa-list-ol"></i>
                </button>
            </div>
        </div>
    );
};


const SearchView: React.FC<SearchViewProps> = ({ onSearch, searchResults, isSearching, playlists, onPlayTrack, onAddToQueue, onAddToPlaylist }) => {
  const [query, setQuery] = useState('');
  
  const debouncedOnSearch = useCallback(
      debounce((searchQuery: string) => onSearch(searchQuery), 500),
      [onSearch]
  );
  
  useEffect(() => {
    debouncedOnSearch(query);
  }, [query, debouncedOnSearch]);

  return (
    <main className="flex-1 bg-gradient-to-b from-zinc-800 to-zinc-900 rounded-lg p-6 overflow-y-auto">
      <div className="relative mb-8">
        <SearchIcon className="absolute top-1/2 -translate-y-1/2 left-4 w-5 h-5 text-zinc-400" />
        <input
          type="text"
          placeholder="Search for songs..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full bg-zinc-700 text-white rounded-full py-3 pl-12 pr-4 text-lg focus:outline-none focus:ring-2 focus:ring-green-500"
        />
      </div>

      {isSearching ? (
        <div className="space-y-2">
            {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="h-14 bg-zinc-800/50 rounded-md animate-pulse"></div>
            ))}
        </div>
      ) : searchResults.length > 0 ? (
        <div>
            <h2 className="text-white text-2xl font-bold mb-4">Search Results</h2>
            {searchResults.map((track, index) => (
                <SearchResultRow 
                    key={`${track.title}-${track.artist}-${index}`}
                    track={track}
                    index={index}
                    playlists={playlists}
                    onPlayTrack={onPlayTrack}
                    onAddToQueue={onAddToQueue}
                    onAddToPlaylist={onAddToPlaylist}
                />
            ))}
        </div>
      ) : (
        <div className="text-center mt-20">
            <h2 className="text-3xl font-bold text-white mb-2">Find your next favorite song</h2>
            <p className="text-zinc-400">Search for artists, songs, albums and more.</p>
        </div>
      )}
    </main>
  );
};

// Simple debounce utility
function debounce<F extends (...args: any[]) => any>(func: F, waitFor: number) {
  let timeout: ReturnType<typeof setTimeout> | null = null;

  const debounced = (...args: Parameters<F>) => {
    if (timeout !== null) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(() => func(...args), waitFor);
  };

  return debounced as (...args: Parameters<F>) => void;
}


export default SearchView;
