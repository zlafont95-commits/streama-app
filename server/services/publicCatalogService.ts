export interface PublicMediaItem {
  id: string;
  title: string;
  name: string;
  artist: string;
  channel: string;
  image: string;
  thumbnail: string;
  plays: number;
  views: number;
  duration: number;
  album: string;
  audioUrl: string;
  videoUrl: string;
  streamUrl: string;
  type: 'track' | 'video';
  source: string;
}

const cache = new Map<string, { expires: number; data: PublicMediaItem[] }>();
const TTL_MS = 10 * 60 * 1000;

export async function fetchPublicJamendoTracks(query = 'electronic', limit = 20): Promise<PublicMediaItem[]> {
  const key = `music:${query}:${limit}`;
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.data;

  const clientId = process.env.JAMENDO_CLIENT_ID || '04c2d735';
  const base = 'https://jamendo.com';
  const url = `${base}?client_id=${encodeURIComponent(clientId)}&format=json&limit=${limit}&search=${encodeURIComponent(query)}&audioformat=mp32`;

  try {
    const res = await fetch(url);
    const json = await res.json();
    const items: PublicMediaItem[] = (json.results || [])
      .filter((t: any) => Boolean(t.audio))
      .map((t: any) => ({
        id: `jamendo-${t.id}`,
        title: t.name || 'Untitled Track',
        name: t.name || 'Untitled Track',
        artist: t.artist_name || 'Jamendo Artist',
        channel: t.artist_name || 'Jamendo Artist',
        image: t.image || '',
        thumbnail: t.image || '',
        plays: Number(t.stats?.rate_listened_total || 1200),
        views: Number(t.stats?.rate_listened_total || 1200),
        duration: Number(t.duration || 180),
        album: t.album_name || 'Creative Commons',
        audioUrl: t.audio,
        videoUrl: '',
        streamUrl: t.audio,
        type: 'track',
        source: 'Jamendo',
      }));

    cache.set(key, { expires: Date.now() + TTL_MS, data: items });
    return items;
  } catch (err) {
    console.error('[PublicCatalog] Jamendo fetch failed:', err);
    return [];
  }
}

export async function fetchPublicArchiveVideos(query = 'space', limit = 12): Promise<PublicMediaItem[]> {
  const key = `video:${query}:${limit}`;
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.data;

  const base = 'https://archive.org';
  const searchUrl = `${base}/advancedsearch.php?q=${encodeURIComponent(query)}+AND+mediatype:(movies)+AND+format:(MPEG4)&fl[]=identifier,title,creator,downloads&rows=${limit}&page=1&output=json`;

  try {
    const res = await fetch(searchUrl);
    const json = await res.json();
    const docs = json.response?.docs || [];

    const resolved = await Promise.all(
      docs.map(async (doc: any): Promise<PublicMediaItem | null> => {
        try {
          const id = encodeURIComponent(doc.identifier);
          const metaRes = await fetch(`${base}/metadata/${id}`);
          const meta = await metaRes.json();
          const mp4 = (meta.files || []).find((f: any) => typeof f.name === 'string' && f.name.toLowerCase().endsWith('.mp4'));
          if (!mp4) return null;

          const streamUrl = `${base}/download/${id}/${encodeURIComponent(mp4.name)}`;
          const thumb = `${base}/services/img/${id}`;
          const creator = Array.isArray(doc.creator) ? doc.creator[0] : (doc.creator || 'Internet Archive');

          return {
            id: `archive-${doc.identifier}`,
            title: doc.title || doc.identifier,
            name: doc.title || doc.identifier,
            artist: creator,
            channel: creator,
            image: thumb,
            thumbnail: thumb,
            plays: Number(doc.downloads || 500),
            views: Number(doc.downloads || 500),
            duration: Math.round(parseFloat(mp4.length || '0')),
            album: 'Public Domain Cinema',
            audioUrl: '',
            videoUrl: streamUrl,
            streamUrl,
            type: 'video',
            source: 'Internet Archive',
          };
        } catch {
          return null;
        }
      })
    );

    const items = resolved.filter((x): x is PublicMediaItem => x !== null);
    cache.set(key, { expires: Date.now() + TTL_MS, data: items });
    return items;
  } catch (err) {
    console.error('[PublicCatalog] Archive.org fetch failed:', err);
    return [];
  }
}
