export interface MovieItem {
  id: string;
  title: string;
  posterUrl: string;
  categories: string[];
  category: string;
  languages: string[];
  language: string;
  genres: string[];
  genre: string;
  releaseYear: string;
  description: string;
  embedUrl: string;
  downloadUrl: string;
}

export interface MoviesApiResponse {
  movies: MovieItem[];
  error?: string;
}
