import React, { useEffect, useState } from 'react';
import api from '../services/api';

interface Favorite {
    id: number;
    restaurant: {
        id: number;
        name: string;
        description: string;
        image: string;
    };
    created_at: string;
}

const Favorites: React.FC = () => {
    const [favorites, setFavorites] = useState<Favorite[]>([]);

    const fetchFavorites = async () => {
        try {
            const response = await api.get('/favorites/');
            setFavorites(response.data);
        } catch (error) {
            console.error('Error fetching favorites', error);
        }
    };

    useEffect(() => {
        fetchFavorites();
    }, []);

    const removeFavorite = async (id: number) => {
        try {
            await api.delete(`/favorites/${id}/`);
            fetchFavorites();
        } catch (error) {
            console.error("Error removing favorite", error);
        }
    };

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-3xl font-bold mb-6">Your Favorites</h1>
            {favorites.length === 0 ? (
                <p>No favorites yet.</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {favorites.map((fav) => (
                        <div key={fav.id} className="border rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
                             {fav.restaurant.image && (
                                <img src={fav.restaurant.image} alt={fav.restaurant.name} className="w-full h-48 object-cover" />
                             )}
                             <div className="p-4">
                                <h2 className="text-xl font-bold mb-2">{fav.restaurant.name}</h2>
                                <p className="text-gray-600 mb-4">{fav.restaurant.description}</p>
                                <button
                                    onClick={() => removeFavorite(fav.id)}
                                    className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                                >
                                    Remove
                                </button>
                             </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Favorites;
