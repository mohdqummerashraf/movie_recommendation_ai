import Image from "next/image";
import Link from "next/link";
import type { Movie } from "@/lib/api";

export default function MovieRow({ title, movies }: { title: string; movies: Movie[] }) {
  if (!movies?.length) return null;
  return <section className="mb-10">
    <h2 className="mb-4 text-xl font-bold md:text-2xl">{title}</h2>
    <div className="movie-row">
      {movies.map(movie => <Link href={`/movie/${movie.id}`} key={movie.id} className="movie-card group">
        <div className="poster-wrap">
          {movie.poster ? <Image src={movie.poster} alt={movie.title} fill sizes="(max-width: 768px) 36vw, 180px" unoptimized className="object-cover transition duration-300 group-hover:scale-105" /> : <div className="poster-fallback">{movie.title}</div>}
        </div>
        <div className="mt-2 text-sm font-semibold">{movie.title}</div>
        <div className="text-xs text-zinc-400">{movie.year} · {movie.genres.slice(0,2).join(", ")}</div>
      </Link>)}
    </div>
  </section>;
}
