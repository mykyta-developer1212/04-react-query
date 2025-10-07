import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import ReactPaginate from "react-paginate";
import { Toaster, toast } from "react-hot-toast";

import SearchBar from "../SearchBar/SearchBar";
import MovieGrid from "../MovieGrid/MovieGrid";
import Loader from "../Loader/Loader";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import MovieModal from "../MovieModal/MovieModal";

import { fetchMovies } from "../../services/movieService";
import type { FetchMoviesResponse } from "../../services/movieService";
import type { Movie } from "../../types/movie";

import css from "./App.module.css";

export default function App() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [lastToastQuery, setLastToastQuery] = useState("");

  const trimmedQuery = query.trim();

  const { data, isFetching, isError } = useQuery<FetchMoviesResponse, Error>({
    queryKey: ["movies", trimmedQuery, page],
    queryFn: () => fetchMovies(trimmedQuery, page),
    enabled: trimmedQuery.length > 0,
    staleTime: 60_000,
    gcTime: 300_000,
    placeholderData: (previousData) => previousData,
  });

  const movies = data?.results ?? [];
  const totalPages = data?.total_pages ?? 0;

  useEffect(() => {
    if (!isFetching && data && trimmedQuery && data.results.length === 0 && lastToastQuery !== trimmedQuery) {
      toast.error("No movies found for your request.");
      setLastToastQuery(trimmedQuery);
    }
  }, [data, isFetching, trimmedQuery, lastToastQuery]);

  useEffect(() => {
    if (isError && trimmedQuery && lastToastQuery !== trimmedQuery) {
      toast.error("There was an error, please try again...");
      setLastToastQuery(trimmedQuery);
    }
  }, [isError, trimmedQuery, lastToastQuery]);

  const handleSearch = (newQuery: string) => {
    setQuery(newQuery);
    setPage(1);
    setLastToastQuery("");
  };

  const handlePageChange = ({ selected }: { selected: number }) => {
    setPage(selected + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div style={{ minHeight: "80vh", padding: "20px" }}>
      <Toaster position="top-right" />
      <SearchBar onSubmit={handleSearch} />

      {isFetching && movies.length === 0 && <Loader />}
      {isError && <ErrorMessage />}

      {!isFetching && movies.length > 0 && (
        <>
          {totalPages > 1 && (
            <ReactPaginate
              pageCount={totalPages}
              pageRangeDisplayed={5}
              marginPagesDisplayed={1}
              onPageChange={handlePageChange}
              forcePage={page - 1}
              containerClassName={css.pagination}
              activeClassName={css.active}
              nextLabel="→"
              previousLabel="←"
            />
          )}
          <MovieGrid movies={movies} onSelect={setSelectedMovie} />
        </>
      )}

      {selectedMovie && <MovieModal movie={selectedMovie} onClose={() => setSelectedMovie(null)} />}
    </div>
  );
}
