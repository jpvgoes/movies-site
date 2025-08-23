import { Client, Databases, ID, Query } from "appwrite";

const VITE_APPWRITE_PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID;
const VITE_APPWRITE_ENDPOINT = import.meta.env.VITE_APPWRITE_ENDPOINT;
const VITE_APPWRITE_DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const VITE_APPWRITE_COLLECTION_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID;

export const updateSearchCount = async (movie) => {
    const client = new Client()
        .setEndpoint(VITE_APPWRITE_ENDPOINT) // Your API Endpoint
        .setProject(VITE_APPWRITE_PROJECT_ID); // Your project ID

    const databases = new Databases(client);

    try {
        const result = await databases.listDocuments(
            VITE_APPWRITE_DATABASE_ID, // databaseId
            VITE_APPWRITE_COLLECTION_ID, // collectionId
            [Query.equal("searchTerm", movie.title)]
        );

        console.log(result);

        if (result.documents.length > 0) {
            const doc = result.documents[0];
            const newCount = (doc.count || 0) + 1;

            await databases.updateDocument(
                VITE_APPWRITE_DATABASE_ID,
                VITE_APPWRITE_COLLECTION_ID,
                doc.$id,
                { count: newCount }
            );
        } else {
            await databases.createDocument(
                VITE_APPWRITE_DATABASE_ID,
                VITE_APPWRITE_COLLECTION_ID,
                ID.unique(),
                {
                    searchTerm: movie.title,
                    count: 1,
                    movie_id: movie.id,
                    poster_url: `http://image.tmdb.org/t/p/w500/${movie.poster_path}`,
                }
            );
        }
    } catch (error) {
        console.log(error);
    }
};

export const getTrendingMovies = async () => {
    const client = new Client()
        .setEndpoint(VITE_APPWRITE_ENDPOINT) // Your API Endpoint
        .setProject(VITE_APPWRITE_PROJECT_ID); // Your project ID

    const databases = new Databases(client);

    try {
        const result = await databases.listDocuments(
            VITE_APPWRITE_DATABASE_ID, // databaseId
            VITE_APPWRITE_COLLECTION_ID, // collectionId
            [Query.orderDesc("count"), Query.limit(10)]
        );

        return result.documents;
    } catch (error) {
        console.log(error);
        return [];
    }
};
