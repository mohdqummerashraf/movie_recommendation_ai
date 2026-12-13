"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Heart, Sparkles } from "lucide-react";
import MovieRow from "@/components/MovieRow";
import { getMovies, getSimilar, getLikes, setLike, type Movie } from "@/lib/api";

export default function MovieDetail({ params }: { params: { id: string } }) {
  const [movie,setMovie] = useState<Movie|null>(null);
  const [similar,setSimilar] = useState<Movie[]>([]);
  const [liked,setLiked] = useState(false);
  const [error,setError] = useState("");
  useEffect(()=>{Promise.all([getMovies(),getSimilar(params.id),getLikes()]).then(([all,s,l])=>{setMovie(all.find(m=>m.id===params.id)||null);setSimilar(s);setLiked(l.includes(params.id));}).catch(()=>setError("Could not load movie details."));},[params.id]);
  async function toggleLike(){try{await setLike(params.id,!liked);setLiked(!liked);}catch{setError("Could not save your preference.");}}
  if(!movie)return <main className="p-10 text-zinc-300">{error||"Loading movie..."}</main>;
  return <main className="min-h-screen">
    <div className="relative min-h-[470px] overflow-hidden">
      {movie.backdrop && <div className="absolute inset-0 bg-cover bg-center opacity-40" style={{backgroundImage:`url(${movie.backdrop})`}}/>}
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent"/><div className="absolute inset-0 bg-gradient-to-t from-[#101010] to-transparent"/>
      <div className="relative px-6 py-10 md:px-14"><Link href="/" className="mb-20 inline-flex items-center gap-2 text-sm"><ArrowLeft size={16}/> Home</Link>
        <div className="flex max-w-3xl items-start gap-6">
          {movie.poster && <div className="relative hidden h-64 w-44 shrink-0 overflow-hidden rounded-lg md:block"><Image src={movie.poster} alt={movie.title} fill unoptimized className="object-cover"/></div>}
          <div><h1 className="mb-3 text-4xl font-black md:text-6xl">{movie.title}</h1><p className="mb-3 text-sm text-zinc-300">{movie.year} · {movie.genres.join(" · ")}</p><p className="mb-5 leading-7 text-zinc-200">{movie.overview}</p>
            <p className="mb-2 text-sm text-zinc-400">Director: {movie.director}</p><p className="mb-6 text-sm text-zinc-400">Cast: {movie.cast.join(", ")}</p>
            <button onClick={toggleLike} className={`inline-flex items-center gap-2 rounded px-5 py-3 font-semibold ${liked?"bg-netflix text-white":"bg-white text-black"}`}><Heart size={18} fill={liked?"currentColor":"none"}/>{liked?"Added to My List":"Add to My List"}</button>
          </div>
        </div>
      </div>
    </div>
    <div className="px-6 py-8 md:px-14"><MovieRow title="Because you viewed this movie" movies={similar}/><p className="flex items-center gap-2 text-xs text-zinc-500"><Sparkles size={14}/> Ranked by vector cosine similarity.</p>{error&&<p className="mt-4 text-red-300">{error}</p>}</div>
  </main>;
}
