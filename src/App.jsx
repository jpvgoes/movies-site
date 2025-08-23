import { useEffect, useState } from "react";
import "./App.css";
import Search from "./components/Search";

const API_BASE_URL = "https://api.themoviedb.org/3/";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const url =
    API_BASE_URL +
    "discover/movie?include_adult=false&include_video=false&language=en-US&page=1&sort_by=popularity.desc";
const options = {
    method: "GET",
    headers: {
        accept: "application/json",
        Authorization: `Bearer ${API_KEY}`,
    },
};

function App() {
    const [searchTerm, setSearchTerm] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [moviesList, setMoviesList] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (!API_KEY) {
            setErrorMessage(
                "API Key não configurada. Verifique o arquivo .env.local"
            );
            return;
        }

        fetch(url, options)
            .then((res) => {
                if (!res.ok) {
                    throw new Error(
                        `Erro na API: ${res.status} ${res.statusText}`
                    );
                }
                return res.json();
            })
            .then((json) => {
                console.log("Filmes carregados:", json);
                setMoviesList(json.results || []);
                setErrorMessage("");
            })
            .catch((err) => {
                console.error("Error fetching movies:", err);
                setErrorMessage(
                    "Error fetching movies, please try again later."
                );
            });
    }, []);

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
                <h1 className="text-white">{searchTerm}</h1>
                <section className="all-movies">
                    <h2>
                        All Movies ({moviesList.length} filmes encontrados)
                        {errorMessage && (
                            <p className="text-red-500">{errorMessage}</p>
                        )}
                    </h2>
                </section>
            </div>
        </main>
    );
}

export default App;
