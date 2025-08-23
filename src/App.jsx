import { useEffect, useState } from "react";
import Search from "./components/Search";
import Spinner from "./components/Spinner";
import MovieCard from "./components/MovieCard";
import { useDebounce } from "use-debounce";
import { updateSearchCount } from "./appWrite";

const API_BASE_URL = "https://api.themoviedb.org/3/";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

function App() {
    const [searchTerm, setSearchTerm] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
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
                await updateSearchCount(
                    searchTerm.toLowerCase(),
                    data.results[0]
                );
            }
        } catch (error) {
            console.error("Error fetching movies:", error);
            setErrorMessage("Error fetching movies, please try again later.");
        } finally {
            setIsLoading(false);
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
    }, [debouncedText]);

    return (
        <main>
            <div className="pattern" />
            <div className="wrapper">
                <header>
                    <img src="./hero.png" alt="hero banner" />
                    <h1>
                        Find <span className="text-gradient">Movies</span>{" "}
                        You'll Enjoy Without the Hassle
                    </h1>
                    <Search
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                    />
                </header>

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
