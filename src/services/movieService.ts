import axios from "axios";
import type { Movie } from "../types/movie";

const BASE_URL = "https://api.themoviedb.org/3";
const TOKEN = import.meta.env.VITE_TMDB_TOKEN;

export interface FetchMoviesResponse {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}

export async function fetchMovies(query: string, page = 1): Promise<FetchMoviesResponse> {
  const trimmed = query.trim();
  if (!trimmed) return { page: 1, results: [], total_pages: 0, total_results: 0 };

  try {
    const resp = await axios.get<FetchMoviesResponse>(`${BASE_URL}/search/movie`, {
      params: { query: trimmed, page },
      headers: { Authorization: `Bearer ${TOKEN}` },
    });
    return resp.data;
  } catch (error) {
    console.error("fetchMovies error:", error);
    return { page: 1, results: [], total_pages: 0, total_results: 0 };
  }
}
