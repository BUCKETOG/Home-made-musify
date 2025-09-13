import { GoogleGenAI, Type } from "@google/genai";
import { Playlist, Track } from '../types';

const FAKE_DELAY = 1000;

const mockPlaylists: Playlist[] = [
    {
        name: "Chill Vibes",
        description: "Relax and unwind with a collection of smooth and mellow tracks.",
        coverUrl: "https://picsum.photos/seed/chill/300/300",
        tracks: [
            { title: "Sunday Morning", artist: "Maroon 5", album: "Songs About Jane", duration: "4:05", source: "gemini" },
            { title: "Better Together", artist: "Jack Johnson", album: "In Between Dreams", duration: "3:27", source: "gemini" },
            { title: "I'm Yours", artist: "Jason Mraz", album: "We Sing. We Dance. We Steal Things.", duration: "4:03", source: "gemini" },
            { title: "Fast Car", artist: "Tracy Chapman", album: "Tracy Chapman", duration: "4:57", source: "gemini" },
            { title: "Banana Pancakes", artist: "Jack Johnson", album: "In Between Dreams", duration: "3:12", source: "gemini" },
            { title: "Ho Hey", artist: "The Lumineers", album: "The Lumineers", duration: "2:43", source: "gemini" },
            { title: "Home", artist: "Edward Sharpe & The Magnetic Zeros", album: "Up from Below", duration: "5:07", source: "gemini" },
            { title: "Skinny Love", artist: "Bon Iver", album: "For Emma, Forever Ago", duration: "3:59", source: "gemini" },
            { title: "Let It Be", artist: "The Beatles", album: "Let It Be", duration: "4:03", source: "gemini" },
            { title: "Here Comes The Sun", artist: "The Beatles", album: "Abbey Road", duration: "3:06", source: "gemini" },
        ]
    },
    {
        name: "Indie Hits",
        description: "The best of independent artists and alternative rock.",
        coverUrl: "https://picsum.photos/seed/indie/300/300",
        tracks: [
            { title: "Tokyo (Vampires & Wolves)", artist: "The Wombats", album: "The Modern Glitch", duration: "4:02", source: "gemini" },
            { title: "Missed the Boat", artist: "Modest Mouse", album: "We Were Dead Before the Ship Even Sank", duration: "4:24", source: "gemini" },
            { title: "The Reeling", artist: "Passion Pit", album: "Manners", duration: "4:48", source: "gemini" },
            { title: "1901", artist: "Phoenix", album: "Wolfgang Amadeus Phoenix", duration: "3:13", source: "gemini" },
            { title: "Young Folks", artist: "Peter Bjorn and John", album: "Writer's Block", duration: "4:39", source: "gemini" },
            { title: "Float On", artist: "Modest Mouse", album: "Good News for People Who Love Bad News", duration: "3:28", source: "gemini" },
            { title: "Take Me Out", artist: "Franz Ferdinand", album: "Franz Ferdinand", duration: "3:57", source: "gemini" },
            { title: "Lisztomania", artist: "Phoenix", album: "Wolfgang Amadeus Phoenix", duration: "4:01", source: "gemini" },
            { title: "Pumped Up Kicks", artist: "Foster The People", album: "Torches", duration: "3:59", source: "gemini" },
            { title: "Walking On A Dream", artist: "Empire of the Sun", album: "Walking on a Dream", duration: "3:16", source: "gemini" },
        ]
    },
];


export const fetchMusicData = async (): Promise<Playlist[]> => {
    console.log("Fetching music data...");
    
    await new Promise(resolve => setTimeout(resolve, FAKE_DELAY));

    if (process.env.API_KEY) {
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: "Generate a list of 5 diverse music playlists. For each playlist, provide a creative name, a short description, and a list of 10 tracks. For each track, include a title, artist, album, and duration in 'M:SS' format. Give me a different set of data each time.",
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.ARRAY,
                        description: "A list of music playlists.",
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                name: { type: Type.STRING, description: "Name of the playlist." },
                                description: { type: Type.STRING, description: "A short description of the playlist." },
                                coverUrl: { type: Type.STRING, description: "A URL for the album cover. Should be a https://picsum.photos URL." },
                                tracks: {
                                    type: Type.ARRAY,
                                    description: "A list of tracks in the playlist.",
                                    items: {
                                        type: Type.OBJECT,
                                        properties: {
                                            title: { type: Type.STRING },
                                            artist: { type: Type.STRING },
                                            album: { type: Type.STRING },
                                            duration: { type: Type.STRING, description: "Duration in M:SS format." },
                                        },
                                        required: ["title", "artist", "album", "duration"],
                                    },
                                },
                            },
                            required: ["name", "description", "tracks", "coverUrl"],
                        },
                    },
                },
            });
            const jsonStr = response.text.trim();
            const playlists = JSON.parse(jsonStr);
            return playlists.map((pl: Playlist) => ({
                ...pl,
                coverUrl: `https://picsum.photos/seed/${pl.name.replace(/\s/g, '')}/300/300`,
                tracks: pl.tracks.map(track => ({ ...track, source: 'gemini' }))
            }));
        } catch(e) {
            console.error("Failed to fetch from Gemini, falling back to mock data.", e);
            return mockPlaylists;
        }
    } else {
        console.warn("API_KEY environment variable not set. Using mock data.");
        return mockPlaylists;
    }
};


export const fetchLyrics = async (title: string, artist: string): Promise<string> => {
    if (!process.env.API_KEY) {
        return `Lyrics for "${title}" by ${artist} are not available. API_KEY is not configured.`;
    }
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Provide the lyrics for the song "${title}" by "${artist}". If you don't know the lyrics, just respond with "Lyrics not available for this song.". Do not add any extra formatting or introductory text.`,
        });
        return response.text;
    } catch (e) {
        console.error("Failed to fetch lyrics from Gemini:", e);
        return `Could not fetch lyrics for "${title}".`;
    }
};

const mockLyrics: { [key: string]: string } = {
    "Better Together": `There's no combination of words I could put on the back of a postcard
No song that I could sing, but I can try for your heart
Our dreams, and they are made out of real things
Like a shoe box of photographs
With sepia-toned loving

Love is the answer, at least for most of the questions in my heart
Like why are we here? And where do we go?
And how come it's so hard?
It's not always easy and
Sometimes life can be deceiving
I'll tell you one thing, it's always better when we're together`,
    "Sunday Morning": `Sunday morning, rain is falling
Steal some covers, share some skin
Clouds are shrouding us in moments unforgettable
You twist to fit the mold that I am in
But things just get so crazy, living life gets hard to do
And I would gladly hit the road, get up and go if I knew
That someday it would lead me back to you
That someday it would lead me back to you

That may be all I need
In darkness, she is all I see
Come and rest your bones with me
Driving slow on Sunday morning
And I never want to leave`,
    "Float On": `I backed my car into a cop car the other day
Well, he just drove off, sometimes life's okay
I ran my mouth off a bit too much, oh, what did I say?
Well, you just laughed it off, it was all okay

And we'll all float on okay
And we'll all float on okay
And we'll all float on okay
And we'll all float on anyway, well`,
};

export const fetchLocalLyrics = async (title: string, artist: string): Promise<string> => {
    console.log(`Searching for local lyrics for "${title}" by ${artist}`);
    await new Promise(resolve => setTimeout(resolve, 200)); // Simulate local search
    const key = Object.keys(mockLyrics).find(k => title.toLowerCase().includes(k.toLowerCase()));
    if (key) {
        return mockLyrics[key];
    }
    return "No local lyrics found for this song.";
};


export const searchTracks = async (query: string): Promise<Track[]> => {
    if (!process.env.API_KEY) {
        console.warn("API_KEY not set. Cannot perform track search.");
        return [];
    }
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Find 15 songs that match the query: "${query}". For each song, provide a title, artist, album, and duration in 'M:SS' format.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    description: "A list of tracks matching the search query.",
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            title: { type: Type.STRING },
                            artist: { type: Type.STRING },
                            album: { type: Type.STRING },
                            duration: { type: Type.STRING, description: "Duration in M:SS format." },
                        },
                        required: ["title", "artist", "album", "duration"],
                    },
                },
            },
        });

        const jsonStr = response.text.trim();
        const tracks = JSON.parse(jsonStr);
        return tracks.map((track: Omit<Track, 'source'>) => ({ ...track, source: 'gemini' }));
    } catch (e) {
        console.error("Failed to search tracks with Gemini:", e);
        return [];
    }
};