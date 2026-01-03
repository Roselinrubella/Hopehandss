import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';

interface Restaurant {
  id: number;
  name: string;
  description: string;
  image: string;
  address: string;
}

const RestaurantList: React.FC = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const response = await api.get('/restaurants/');
        setRestaurants(response.data);
      } catch (error) {
        console.error('Error fetching restaurants', error);
      }
    };

    fetchRestaurants();
  }, []);

  const addToFavorites = async (restaurantId: number) => {
    try {
      await api.post('/favorites/', { restaurant_id: restaurantId });
      alert('Added to favorites!');
    } catch (error) {
      console.error('Error adding to favorites', error);
      alert('Could not add to favorites. You might already have it or need to login.');
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Restaurants</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {restaurants.map((restaurant) => (
          <div key={restaurant.id} className="border rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 relative">
            {restaurant.image && (
              <img src={restaurant.image} alt={restaurant.name} className="w-full h-48 object-cover" />
            )}
            <div className="p-4">
              <h2 className="text-xl font-bold mb-2">{restaurant.name}</h2>
              <p className="text-gray-600 mb-4">{restaurant.description}</p>
              <div className="flex justify-between items-center">
                <Link to={`/restaurant/${restaurant.id}`} className="inline-block bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600">
                    View Menu
                </Link>
                <button
                    onClick={() => addToFavorites(restaurant.id)}
                    className="text-red-500 hover:text-red-700"
                >
                    ♥ Favorite
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RestaurantList;
