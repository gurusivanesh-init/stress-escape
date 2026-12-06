import { Router, type IRouter, type Response } from "express";
import { pool } from "@workspace/db";
import { type AuthedRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/music/search", async (req: AuthedRequest, res: Response) => {
  const q = String(req.query.q ?? "").trim();
  if (!q) {
    res.json({ results: [] });
    return;
  }

  const allResults: Array<{
    title: string;
    artist: string;
    audioUrl: string;
    durationSeconds: number;
    artworkUrl: string | null;
    isFullLength: boolean;
  }> = [];

  try {
    const itunesUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=15`;
    const itunesRes = await fetch(itunesUrl);
    if (itunesRes.ok) {
      const data = (await itunesRes.json()) as { results?: Array<any> };
      const tracks = (data.results || [])
        .filter((s: any) => s.previewUrl && s.trackName)
        .map((s: any) => ({
          title: s.trackName,
          artist: s.artistName || "Artist",
          audioUrl: s.previewUrl,
          durationSeconds: Math.max(30, Math.round((s.trackTimeMillis || 30000) / 1000)),
          artworkUrl: s.artworkUrl100 || null,
          isFullLength: false,
        }));
      allResults.push(...tracks);
    }
  } catch {}

  try {
    const jamendoUrl = `https://api.jamendo.com/v3.0/tracks/?client_id=56d30c95&format=json&limit=6&namesearch=${encodeURIComponent(q)}&audioformat=mp32&include=musicinfo`;
    const jamRes = await fetch(jamendoUrl);
    if (jamRes.ok) {
      const jamData = (await jamRes.json()) as { results?: Array<any> };
      if (Array.isArray(jamData.results)) {
        const tracks = jamData.results
          .filter((s: any) => (s.audio || s.audiodownload) && s.name && Number(s.duration) > 20)
          .map((s: any) => ({
            title: s.name,
            artist: s.artist_name || "Jamendo Artist",
            audioUrl: s.audio || s.audiodownload,
            durationSeconds: Math.max(60, Number(s.duration || 180)),
            artworkUrl: s.image || null,
            isFullLength: true,
          }));
        allResults.unshift(...tracks);
      }
    }
  } catch {}

  res.json({ results: allResults });
});

router.post("/music", async (req: AuthedRequest, res: Response) => {
  const title = String(req.body.title ?? "").trim();
  const artist = String(req.body.artist ?? "").trim() || "Unknown artist";
  const audioUrl = String(req.body.audioUrl ?? "").trim();
  const durationSeconds = Math.max(1, Number(req.body.durationSeconds ?? 180));
  if (!title || !audioUrl) {
    res.status(400).json({ message: "Song title and audio URL are required" });
    return;
  }

  const result = await pool.query(
    `INSERT INTO music_songs (user_id, title, artist, duration_seconds, audio_url) VALUES ($1, $2, $3, $4, $5) RETURNING id, title, artist, duration_seconds AS "durationSeconds", audio_url AS "audioUrl", is_favorite AS "isFavorite"`,
    [req.appUserId, title, artist, durationSeconds, audioUrl],
  );
  res.status(201).json(result.rows[0]);
});

router.patch("/music/:id", async (req: AuthedRequest, res: Response) => {
  const result = await pool.query(
    `UPDATE music_songs SET is_favorite = $1 WHERE id = $2::integer AND (user_id IS NULL OR user_id = $3) RETURNING id, title, artist, duration_seconds AS "durationSeconds", audio_url AS "audioUrl", is_favorite AS "isFavorite"`,
    [Boolean(req.body.isFavorite), req.params.id, req.appUserId],
  );
  if (!result.rowCount) {
    res.status(404).json({ message: "Song not found" });
    return;
  }
  res.json(result.rows[0]);
});

router.delete("/music/:id", async (req: AuthedRequest, res: Response) => {
  const result = await pool.query(
    `DELETE FROM music_songs WHERE id = $1::integer AND user_id = $2`,
    [req.params.id, req.appUserId],
  );
  if (!result.rowCount) {
    res.status(404).json({ message: "Song not found" });
    return;
  }
  res.status(204).end();
});

export default router;
