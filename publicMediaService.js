const JAMENDO_CLIENT_ID = process.env.JAMENDO_CLIENT_ID;

export async function searchPublicMusic(query = 'chill', limit = 15) {
  if (!JAMENDO_CLIENT_ID) return [];
  const url = `https://jamendo.com{JAMENDO_CLIENT_ID}&format=json&limit=${limit}&search=${encodeURIComponent(query)}&include=musicinfo`;
  const res = await fetch(url);
  const data = await res.json();

  return (data.results || []).map((track) => ({
    id: `jamendo-${track.id}`,
    title: track.name,
    artist: track.artist_name,
    type: 'music',
    streamUrl: track.audio,
    coverUrl: track.image,
    duration: track.duration,
    source: 'Jamendo'
  }));
}

export async function searchPublicVideos(query = 'space', limit = 8) {
  const searchUrl = `https://archive.org{encodeURIComponent(query)}+AND+mediatype:(movies)+AND+format:(MPEG4)&fl[]=identifier,title,creator&rows=${limit}&page=1&output=json`;
  const res = await fetch(searchUrl);
  const data = await res.json();
  const docs = data.response?.docs || [];

  const videos = await Promise.all(
    docs.map(async (doc) => {
      try {
        const metaRes = await fetch(`https://archive.org{doc.identifier}`);
        const meta = await metaRes.json();
        const mp4File = (meta.files || []).find((f) => f.name && f.name.endsWith('.mp4'));
        if (!mp4File) return null;

        return {
          id: `archive-${doc.identifier}`,
          title: doc.title || doc.identifier,
          artist: Array.isArray(doc.creator) ? doc.creator[0] : (doc.creator || 'Internet Archive'),
          type: 'video',
          streamUrl: `https://archive.org{doc.identifier}/${encodeURIComponent(mp4File.name)}`,
          coverUrl: `https://archive.org{doc.identifier}`,
          duration: Math.round(parseFloat(mp4File.length || 0)),
          source: 'Internet Archive'
        };
      } catch {
        return null;
      }
    })
  );

  return videos.filter(Boolean);
}
