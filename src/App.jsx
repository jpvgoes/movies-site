import { useEffect, useState } from "react";
import Search from "./components/Search";
import Spinner from "./components/Spinner";
import MovieCard from "./components/MovieCard";
import SplitText from "./components/SplitText";
import { useDebounce } from "use-debounce";
import { getTrendingMovies, updateSearchCount } from "./appWrite";

const API_BASE_URL = "https://api.themoviedb.org/3/";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

function App() {
    const [searchTerm, setSearchTerm] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [trandingMovies, setTrandingMovies] = useState([]);
    const [moviesList, setMoviesList] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [debouncedText] = useDebounce(searchTerm, 1000);

    const fetchMovies = async (query = "") => {
        const url =
            API_BASE_URL +
            (query
                ? `search/movie?query=${encodeURIComponent(query)}`
                : "discover/movie?include_video=false&sort_by=popularity.desc");
        const options = {
            method: "GET",
            headers: {
                accept: "application/json",
                Authorization: `Bearer ${API_KEY}`,
            },
        };
        setIsLoading(true);
        setErrorMessage("");
        try {
            const response = await fetch(url, options);

            if (!response.ok) {
                throw new Error(
                    `Erro na API: ${response.status} ${response.statusText}`
                );
            }

            const data = await response.json();
            console.log(data);
            setMoviesList(data.results || []);

            if (query && data.results.length > 0) {
                await updateSearchCount(data.results[0]);
            }
        } catch (error) {
            console.error("Error fetching movies:", error);
            setErrorMessage("Error fetching movies, please try again later.");
        } finally {
            setIsLoading(false);
        }
    };

    const loadTrendigMovies = async () => {
        try {
            const movies = await getTrendingMovies();
            setTrandingMovies(movies);
        } catch (error) {
            console.log(`Error fetching trending movies: ${error}`);
        }
    };

    useEffect(() => {
        if (!API_KEY) {
            setErrorMessage(
                "API Key não configurada. Verifique o arquivo .env.local"
            );
            return;
        }

        fetchMovies(debouncedText);
    }, [debouncedText]); // Only re-run the effect if debouncedText changes

    useEffect(() => {
        loadTrendigMovies();
    }, []); // "[]" means this effect runs only once when the component mounts

    return (
        <main>
            <div className="pattern" />
            <div className="wrapper">
                <header>
                    <img src="./hero.png" alt="hero banner" />
                    <SplitText
                        text="Find Movies You'll Enjoy Without the Hassle"
                        className="text-5xl sm:text-[64px] font-semibold text-center"
                        delay={100}
                        duration={0.6}
                        ease="power3.out"
                        splitType="words"
                        from={{ opacity: 0, y: 40 }}
                        to={{ opacity: 1, y: 0 }}
                        threshold={0.1}
                        rootMargin="-100px"
                        textAlign="center"
                    />
                    <Search
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                    />
                </header>

                {trandingMovies.length > 0 && (
                    <section className="trending">
                        <h2>Tranding Movies</h2>
                        <ul>
                            {trandingMovies.map((movie, index) => (
                                <li key={movie.$id} movie={movie}>
                                    <p>{index + 1}</p>
                                    <img
                                        src={movie.poster_url}
                                        alt={movie.title}
                                    />
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                <section className="all-movies">
                    <h2 className="mt-[20px]">All Movies</h2>
                    {isLoading ? (
                        <Spinner />
                    ) : errorMessage ? (
                        <p className="text-red-500">{errorMessage}</p>
                    ) : (
                        <ul>
                            {moviesList.map((movie) => (
                                <MovieCard
                                    key={movie.id}
                                    movie={movie}
                                ></MovieCard>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </main>
    );
}

export default App;
