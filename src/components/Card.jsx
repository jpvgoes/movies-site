import { useEffect, useState } from "react";

function Card({ title }) {
    const [hasLiked, setHasLiked] = useState(false);
    const [count, setCount] = useState(0);

    useEffect(() => {
        console.log(`tile:${title} ; hasLiked:${hasLiked}`);
    }, [hasLiked]);

    return (
        <div onClick={() => setCount((prevState) => prevState + 1)}>
            <h2>
                {title} - {count || null}
            </h2>
            <button onClick={() => setHasLiked(!hasLiked)}>
                {hasLiked ? "❤️" : "🤍"}
            </button>
        </div>
    );
}

export default Card;
