/**
 * Safely extracts YouTube Video ID from various URL formats:
 * - https://www.youtube.com/watch?v=dQw4w9WgXcQ
 * - https://youtu.be/dQw4w9WgXcQ
 * - https://www.youtube.com/shorts/dQw4w9WgXcQ
 * - https://www.youtube.com/embed/dQw4w9WgXcQ
 */
export function extractYoutubeVideoId(urlOrId: string): string | null {
  if (!urlOrId || typeof urlOrId !== 'string') return null;

  const trimmed = urlOrId.trim();

  // If already an 11-character video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    
    // youtube.com/watch?v=...
    if (parsed.hostname.includes('youtube.com')) {
      if (parsed.searchParams.has('v')) {
        const v = parsed.searchParams.get('v');
        if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      }
      
      // youtube.com/shorts/... or youtube.com/embed/...
      const pathParts = parsed.pathname.split('/').filter(Boolean);
      if (pathParts.length >= 2 && (pathParts[0] === 'shorts' || pathParts[0] === 'embed')) {
        if (/^[a-zA-Z0-9_-]{11}$/.test(pathParts[1])) return pathParts[1];
      }
    }

    // youtu.be/...
    if (parsed.hostname.includes('youtu.be')) {
      const pathParts = parsed.pathname.split('/').filter(Boolean);
      if (pathParts.length >= 1 && /^[a-zA-Z0-9_-]{11}$/.test(pathParts[0])) {
        return pathParts[0];
      }
    }
  } catch (e) {
    // Return null on invalid URL
  }

  return null;
}

/**
 * Fetches real transcript text for a YouTube video.
 * Throws explicit error "Transcript unavailable for this video." if no caption track is available.
 */
export async function fetchYoutubeTranscript(videoId: string): Promise<string> {
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  let html = '';
  try {
    const pageRes = await fetch(watchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    if (!pageRes.ok) {
      throw new Error('Transcript unavailable for this video.');
    }
    html = await pageRes.text();
  } catch (err) {
    throw new Error('Transcript unavailable for this video.');
  }

  // Method 1: Check captionTracks in HTML
  const startIdx = html.indexOf('"captionTracks":');
  if (startIdx !== -1) {
    const bracketStart = html.indexOf('[', startIdx);
    let depth = 0;
    let bracketEnd = -1;
    for (let i = bracketStart; i < html.length; i++) {
      if (html[i] === '[') depth++;
      else if (html[i] === ']') depth--;
      if (depth === 0) {
        bracketEnd = i;
        break;
      }
    }

    if (bracketStart !== -1 && bracketEnd !== -1) {
      try {
        const tracksJson = html.slice(bracketStart, bracketEnd + 1);
        const tracks = JSON.parse(tracksJson);
        if (Array.isArray(tracks) && tracks.length > 0) {
          const track =
            tracks.find((t: any) => t.languageCode === 'en' || t.vssId?.includes('.en')) || tracks[0];

          let baseUrl = track.baseUrl.replace(/\\u0026/g, '&').replace(/&amp;/g, '&');
          const capRes = await fetch(baseUrl, {
            headers: {
              'User-Agent':
                'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
            },
          });

          if (capRes.ok) {
            const xml = await capRes.text();
            const regex = /<text[^>]*>([\s\S]*?)<\/text>/g;
            const matches: string[] = [];
            let match: RegExpExecArray | null;
            while ((match = regex.exec(xml)) !== null) {
              matches.push(match[1]);
            }
            if (matches.length > 0) {
              const fullText = matches
                .map((m) =>
                  m
                    .replace(/&amp;/g, '&')
                    .replace(/&#39;/g, "'")
                    .replace(/&quot;/g, '"')
                    .replace(/&lt;/g, '<')
                    .replace(/&gt;/g, '>')
                    .replace(/\n/g, ' ')
                )
                .join(' ')
                .replace(/\s+/g, ' ')
                .trim();

              if (fullText.length > 0) {
                return fullText;
              }
            }
          }
        }
      } catch (e) {
        // Fallthrough to Method 2
      }
    }
  }

  // Method 2: Try YouTube InnerTube get_transcript API using page INNERTUBE_API_KEY
  try {
    const apiKeyMatch = html.match(/"INNERTUBE_API_KEY":\s*"([^"]+)"/);
    const splitted = html.split('ytInitialData = ');

    if (apiKeyMatch && splitted.length >= 2) {
      const apiKey = apiKeyMatch[1];
      const jsonStr = splitted[1].split(';</script>')[0];
      const data = JSON.parse(jsonStr);

      const findTranscriptParams = (obj: any): string | null => {
        if (!obj || typeof obj !== 'object') return null;
        if (obj.getTranscriptEndpoint?.params) return obj.getTranscriptEndpoint.params;
        for (const k of Object.keys(obj)) {
          const found = findTranscriptParams(obj[k]);
          if (found) return found;
        }
        return null;
      };

      const params = findTranscriptParams(data);
      if (params) {
        const transcriptRes = await fetch(
          `https://www.youtube.com/youtubei/v1/get_transcript?key=${apiKey}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'User-Agent':
                'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
            },
            body: JSON.stringify({
              context: {
                client: {
                  clientName: 'WEB',
                  clientVersion: '2.20240308.00.00',
                  hl: 'en',
                  gl: 'US',
                },
              },
              params,
            }),
          }
        );

        if (transcriptRes.ok) {
          const resJson = await transcriptRes.json();
          const extractTextRuns = (obj: any): string => {
            let str = '';
            if (!obj || typeof obj !== 'object') return '';
            if (Array.isArray(obj.runs)) {
              for (const r of obj.runs) {
                if (r.text) str += r.text + ' ';
              }
            }
            for (const k of Object.keys(obj)) {
              str += extractTextRuns(obj[k]);
            }
            return str;
          };

          const fullText = extractTextRuns(resJson).replace(/\s+/g, ' ').trim();
          if (fullText.length > 0) {
            return fullText;
          }
        }
      }
    }
  } catch (e) {
    // Fallthrough to error
  }

  // Mandatory Step 14: Never fake YouTube transcripts
  throw new Error('Transcript unavailable for this video.');
}
