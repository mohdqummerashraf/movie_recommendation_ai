"use client";
import { useEffect, useState } from "react";
import { Search, Film, Sparkles, Heart } from "lucide-react";
import MovieRow from "@/components/MovieRow";
import { getMovies, getRecommendations, searchMovies, type Movie } from "@/lib/api";

export default function Home() {
  const [movies,setMovies] = useState<Movie[]>([]);
  const [recommended,setRecommended] = useState<Movie[]>([]);
  const [results,setResults] = useState<Movie[] | null>(null);
  const [query,setQuery] = useState("");
  const [error,setError] = useState("");
  useEffect(()=>{ Promise.all([getMovies(),getRecommendations()]).then(([m,r])=>{setMovies(m);setRecommended(r)}).catch(()=>setError("Could not connect to the API. Start the FastAPI backend on port 8000.")); },[]);
  async function search(e: React.FormEvent){e.preventDefault(); if(!query.trim()){setResults(null);return;} try{setResults(await searchMovies(query));}catch{setError("Search failed. Check the backend.");}}
  const hero = movies[1] || movies[0];
  return <main className="min-h-screen">
    <header className="fixed top-0 z-20 flex w-full items-center justify-between bg-black/80 px-5 py-4 backdrop-blur md:px-12">
      <a href="/" className="text-2xl font-black tracking-tight text-netflix">CINEMATCH</a>
      <nav className="hidden gap-6 text-sm text-zinc-300 md:flex"><a href="#discover">Discover</a><a href="#personal">For you</a><a href="#catalog">Movies</a></nav>
      <form onSubmit={search} className="flex items-center gap-2 rounded border border-zinc-600 bg-black px-3 py-2">
        <Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by story..." className="w-32 bg-transparent text-sm outline-none md:w-56"/>
        <button className="text-xs text-zinc-300">Search</button>
      </form>
    </header>
    {hero && !results && <section className="relative flex min-h-[570px] items-end overflow-hidden px-6 pb-16 pt-28 md:px-14">
      {hero.backdrop && <div className="absolute inset-0 bg-cover bg-center opacity-40" style={{backgroundImage:`url(${hero.backdrop})`}}/>}
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent"/><div className="absolute inset-0 bg-gradient-to-t from-[#101010] via-transparent to-black/30"/>
      <div className="relative max-w-2xl"><div className="mb-4 flex items-center gap-2 text-sm font-bold text-netflix"><Film size={18}/> C I N E M A T C H&nbsp; O R I G I N A L</div>
        <h1 className="mb-4 text-5xl font-black md:text-7xl">{hero.title}</h1><p className="mb-6 max-w-xl text-sm leading-6 text-zinc-200 md:text-base">{hero.overview}</p>
        <a href={`/movie/${hero.id}`} className="rounded bg-white px-6 py-3 font-bold text-black hover:bg-zinc-200">View details</a>
      </div>
    </section>}
    <div className="px-5 pb-16 md:px-12">
      {error && <p className="my-8 rounded bg-red-950 p-4 text-sm text-red-200">{error}</p>}
      {results ? <><div className="mb-5 mt-24 flex items-center justify-between"><h2 className="text-2xl font-bold">Semantic search results</h2><button onClick={()=>{setResults(null);setQuery("")}} className="text-sm text-zinc-400">Clear search</button></div><MovieRow title={`Matches for “${query}”`} movies={results}/></> : <>
        <div id="personal" className="-mt-2"><MovieRow title="✨ Recommended for you" movies={recommended}/></div>
        <div id="discover"><MovieRow title="Trending in the catalog" movies={movies.slice(0,8)}/></div>
        <MovieRow title="Mind-bending stories" movies={movies.filter(m=>m.genres.includes("Sci-Fi") || m.genres.includes("Mystery"))}/>
        <div id="catalog"><MovieRow title="Explore all movies" movies={movies}/></div>
        <p className="mt-8 flex items-center gap-2 text-xs text-zinc-500"><Sparkles size={14}/> Recommendations powered by sentence embeddings and cosine similarity. Like movies to personalize your feed.</p>
      </>}
    </div>
  </main>;
}
