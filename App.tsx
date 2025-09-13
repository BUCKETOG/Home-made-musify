import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import MainContent from './components/MainContent';
import Player from './components/Player';
import QueueView from './components/QueueView';
import LyricsView from './components/LyricsView';
import Toast from './components/Toast';
import AddUrlModal from './components/AddUrlModal';
import SearchView from './components/SearchView';
import { Playlist, Track } from './types';
import { fetchMusicData, fetchLyrics, fetchLocalLyrics, searchTracks } from './services/geminiService';
import { useMusicPlayer } from './hooks/useMusicPlayer';

declare var jsmediatags: any;

const App: React.FC = () => {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [queue, setQueue] = useState<Track[]>([]);
  const [isQueueVisible, setIsQueueVisible] = useState(false);
  const [isLyricsVisible, setIsLyricsVisible] = useState(false);
  const [lyrics, setLyrics] = useState('');
  const [lyricsLoading, setLyricsLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [isAddUrlModalVisible, setIsAddUrlModalVisible] = useState(false);
  const [activeView, setActiveView] = useState<'playlist' | 'search'>('playlist');
  const [searchResults, setSearchResults] = useState<Track[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const {
    currentTrack,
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
  } = useMusicPlayer(playlists, queue, setQueue);

  useEffect(() => {
    const loadMusicData = async () => {
      setIsLoading(true);
      const data = await fetchMusicData();
      setPlaylists(data);

      const hash = window.location.hash.replace('#playlist=', '');
      if (hash) {
        const playlistName = decodeURIComponent(hash);
        const foundPlaylist = data.find(p => p.name === playlistName);
        if (foundPlaylist) {
          setSelectedPlaylist(foundPlaylist);
        } else if (data.length > 0) {
          setSelectedPlaylist(data[0]);
        }
      } else if (data.length > 0) {
        setSelectedPlaylist(data[0]);
      }
      setIsLoading(false);
    };
    loadMusicData();
  }, []);

  useEffect(() => {
    if (currentTrack && !currentTrack.lyrics) {
        const getLyrics = async () => {
            setLyricsLoading(true);
            setLyrics('');
            
            let fetchedLyrics = await fetchLyrics(currentTrack.title, currentTrack.artist);

            const isNotAvailable = fetchedLyrics.toLowerCase().includes("not available") || fetchedLyrics.toLowerCase().includes("could not fetch");

            if (isNotAvailable) {
                fetchedLyrics = await fetchLocalLyrics(currentTrack.title, currentTrack.artist);
            }
            
            setLyrics(fetchedLyrics);
            setLyricsLoading(false);

            const lyricFound = !fetchedLyrics.toLowerCase().includes("not available") && !fetchedLyrics.toLowerCase().includes("no local lyrics found");

            if (lyricFound) {
                 setPlaylists(prev => 
                    prev.map(p => ({
                        ...p,
                        tracks: p.tracks.map(t => 
                            (t.title === currentTrack.title && t.artist === currentTrack.artist && t.url === currentTrack.url)
                            ? { ...t, lyrics: fetchedLyrics }
                            : t
                        )
                    }))
                );
            }
        };
        getLyrics();
    } else if (currentTrack && currentTrack.lyrics) {
        setLyrics(currentTrack.lyrics);
        setLyricsLoading(false);
    }
  }, [currentTrack]);

  const handleSelectPlaylist = (playlist: Playlist) => {
    setSelectedPlaylist(playlist);
    window.location.hash = `playlist=${encodeURIComponent(playlist.name)}`;
  }

  const handlePlayTrack = (track: Track, playlist: Playlist, trackIndex: number) => {
    playTrack(track, playlist, trackIndex);
    if (selectedPlaylist?.name !== playlist.name) {
      handleSelectPlaylist(playlist);
      setActiveView('playlist');
    }
  }

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleAddToQueue = (track: Track) => {
    setQueue(prev => [...prev, track]);
    showToast('Added to queue');
  };

  const handlePlayNext = (track: Track) => {
    setQueue(prev => [track, ...prev]);
    showToast('Playing next');
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    showToast('Playlist link copied to clipboard!');
  };

  const handleUpdatePlaylist = (originalName: string, newDetails: { name: string, description: string }) => {
    setPlaylists(prev => {
      const newPlaylists = prev.map(p =>
        p.name === originalName ? { ...p, ...newDetails } : p
      );
      if (selectedPlaylist?.name === originalName) {
        const updatedSelected = newPlaylists.find(p => p.name === newDetails.name);
        setSelectedPlaylist(updatedSelected || null);
        if (updatedSelected) {
          window.location.hash = `playlist=${encodeURIComponent(updatedSelected.name)}`;
        }
      }
      return newPlaylists;
    });
    showToast('Playlist updated');
  };

  const handleRemoveTrack = (playlistName: string, trackToRemove: Track) => {
    setPlaylists(prev => prev.map(p => {
      if (p.name === playlistName) {
        return {
          ...p,
          tracks: p.tracks.filter(t => t.title !== trackToRemove.title || t.artist !== trackToRemove.artist || t.url !== trackToRemove.url)
        };
      }
      return p;
    }));
  };
  
  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
        setSearchResults([]);
        return;
    }
    setIsSearching(true);
    const results = await searchTracks(query);
    setSearchResults(results);
    setIsSearching(false);
  }, []);

  const handleAddToPlaylist = (track: Track, playlistName: string) => {
    setPlaylists(prev =>
        prev.map(p =>
            p.name === playlistName
                ? { ...p, tracks: [...p.tracks, track] }
                : p
        )
    );
    showToast(`Added "${track.title}" to ${playlistName}`);
  };

  const handleAddFromUrl = (url: string) => {
    const newTrack: Track = {
      title: url.split('/').pop()?.split('.')[0] || 'Remote Track',
      artist: 'Remote Source',
      album: 'Unknown Album',
      duration: '0:00',
      source: 'local',
      url: url,
    };
    handleAddSongs(null, [newTrack], "Remote Songs");
    setIsAddUrlModalVisible(false);
    showToast('Song added from URL');
  };

  const handleAddSongs = async (files: FileList | null, remoteTracks: Track[] = [], playlistName = "My Uploads") => {
    if (!files && remoteTracks.length === 0) return;

    const readTags = (file: File): Promise<Track> => new Promise((resolve) => {
      const arrayBufferToBase64 = (buffer: ArrayBuffer) => {
        let binary = '';
        const bytes = new Uint8Array(buffer);
        for (let i = 0; i < bytes.byteLength; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        return window.btoa(binary);
      };

      jsmediatags.read(file, {
        onSuccess: (tag: any) => {
          const { title, artist, album, picture } = tag.tags;
          let cover = undefined;
          if (picture) {
            const base64String = arrayBufferToBase64(picture.data);
            cover = `data:${picture.format};base64,${base64String}`;
          }

          resolve({
            title: title || file.name.replace(/\.[^/.]+$/, ""),
            artist: artist || "Unknown Artist",
            album: album || "Unknown Album",
            duration: "0:00",
            url: URL.createObjectURL(file),
            source: 'local',
            cover: cover
          });
        },
        onError: (error: any) => {
          console.error('Error reading tags for:', file.name, error);
          resolve({
            title: file.name.replace(/\.[^/.]+$/, ""),
            artist: "Unknown Artist",
            album: "Unknown Album",
            duration: "0:00",
            url: URL.createObjectURL(file),
            source: 'local',
          });
        }
      });
    });

    const newLocalTracks = files ? await Promise.all(Array.from(files).map(readTags)) : [];
    const newTracks = [...newLocalTracks, ...remoteTracks];
    if (newTracks.length === 0) return;

    setPlaylists(prev => {
      const existingPlaylist = prev.find(p => p.name === playlistName);
      if (existingPlaylist) {
        return prev.map(p => p.name === playlistName ? { ...p, tracks: [...p.tracks, ...newTracks] } : p);
      } else {
        const newPlaylist = {
          name: playlistName,
          description: playlistName === "My Uploads" ? "Songs you've added from your computer." : "Songs added from remote URLs.",
          coverUrl: `https://picsum.photos/seed/${playlistName.replace(/\s/g, '')}/300/300`,
          tracks: newTracks
        };
        const updatedPlaylists = [...prev, newPlaylist];
        if (!selectedPlaylist) {
          handleSelectPlaylist(newPlaylist);
        }
        return updatedPlaylists;
      }
    });
  };

  return (
    <div className="h-screen w-screen flex flex-col p-2 bg-black text-white font-sans">
      <div className="flex-grow flex gap-2 overflow-hidden">
        <Sidebar
          playlists={playlists}
          onSelectPlaylist={handleSelectPlaylist}
          isLoading={isLoading}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onAddSongs={handleAddSongs}
          onAddFromUrl={() => setIsAddUrlModalVisible(true)}
          activeView={activeView}
          onSetView={setActiveView}
        />
        <div className="flex-1 flex overflow-hidden">
          {activeView === 'playlist' ? (
            <MainContent
              playlist={selectedPlaylist}
              currentTrack={currentTrack}
              onPlayTrack={handlePlayTrack}
              isLoading={isLoading}
              isPlaying={isPlaying}
              searchTerm={searchTerm}
              onAddToQueue={handleAddToQueue}
              onPlayNext={handlePlayNext}
              onShare={handleShare}
              onUpdatePlaylist={handleUpdatePlaylist}
              onRemoveTrack={handleRemoveTrack}
            />
          ) : (
            <SearchView
                onSearch={handleSearch}
                searchResults={searchResults}
                isSearching={isSearching}
                playlists={playlists}
                onPlayTrack={(track) => playTrack(track, { name: "Search Results", description: "", coverUrl: "", tracks: searchResults }, searchResults.findIndex(t => t.title === track.title && t.artist === track.artist))}
                onAddToQueue={handleAddToQueue}
                onAddToPlaylist={handleAddToPlaylist}
            />
          )}

          {isQueueVisible && (
            <QueueView
              currentTrack={currentTrack}
              queue={queue}
              onClose={() => setIsQueueVisible(false)}
              onReorder={setQueue}
            />
          )}
        </div>
      </div>
      <Player
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        progress={progress}
        volume={volume}
        duration={duration}
        repeatMode={repeatMode}
        isQueueVisible={isQueueVisible}
        togglePlayPause={togglePlayPause}
        playNext={playNext}
        playPrevious={playPrevious}
        seek={seek}
        setVolume={setVolume}
        toggleRepeatMode={toggleRepeatMode}
        onToggleQueue={() => setIsQueueVisible(prev => !prev)}
        onToggleLyrics={() => setIsLyricsVisible(true)}
      />
      {isLyricsVisible && currentTrack && (
        <LyricsView
          currentTrack={currentTrack}
          lyrics={lyrics}
          isLoading={lyricsLoading}
          onClose={() => setIsLyricsVisible(false)}
        />
      )}
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage('')} />}
      {isAddUrlModalVisible && (
        <AddUrlModal onClose={() => setIsAddUrlModalVisible(false)} onAdd={handleAddFromUrl} />
      )}
    </div>
  );
}

export default App;