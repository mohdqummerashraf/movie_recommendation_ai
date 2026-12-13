export type Movie = {
  id: string; title: string; year: number; overview: string; genres: string[];
  director: string; cast: string[]; poster?: string | null; backdrop?: string | null;
  similarity?: number;
};
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const headers = { "X-User-Id": "demo-user" };
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, { ...init, headers: { ...headers, ...(init?.headers || {}) }, cache: "no-store" });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}
export const getMovies = () => request<Movie[]>("/api/movies");
export const getRecommendations = () => request<Movie[]>("/api/recommendations");
export const getSimilar = (id: string) => request<Movie[]>(`/api/movies/${id}/similar`);
export const searchMovies = (q: string) => request<Movie[]>(`/api/search?q=${encodeURIComponent(q)}`);
export const getLikes = () => request<string[]>("/api/likes");
export const setLike = (id: string, liked: boolean) => request(`/api/movies/${id}/like`, { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({liked}) });
