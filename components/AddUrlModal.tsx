
import React, { useState } from 'react';
import XIcon from './icons/XIcon';

interface AddUrlModalProps {
  onClose: () => void;
  onAdd: (url: string) => void;
}

const AddUrlModal: React.FC<AddUrlModalProps> = ({ onClose, onAdd }) => {
  const [url, setUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onAdd(url.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center">
      <div className="bg-zinc-800 p-6 rounded-lg shadow-xl w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Add Song from URL</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-white">
            <XIcon className="w-6 h-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <p className="text-zinc-400 mb-4 text-sm">
            Enter the URL of an audio file (e.g., .mp3, .wav). Metadata will not be fetched.
          </p>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/song.mp3"
            className="w-full bg-zinc-700 text-white p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            required
          />
          <div className="mt-6 flex justify-end gap-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-zinc-600 rounded-md hover:bg-zinc-500 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 rounded-md hover:bg-green-500 transition-colors font-semibold"
            >
              Add Song
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddUrlModal;
