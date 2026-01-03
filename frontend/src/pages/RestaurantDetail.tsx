import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';

interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
}

interface Category {
  id: number;
  name: string;
}

interface MenuData {
  category: Category;
  items: MenuItem[];
}

const RestaurantDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [menu, setMenu] = useState<MenuData[]>([]);
  const [restaurantName, setRestaurantName] = useState('');

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        // Fetch restaurant details for name
        const restResponse = await api.get(`/restaurants/${id}/`);
        setRestaurantName(restResponse.data.name);

        // Fetch menu
        const response = await api.get(`/restaurants/${id}/menu/`);
        setMenu(response.data);
      } catch (error) {
        console.error('Error fetching menu', error);
      }
    };

    fetchMenu();
  }, [id]);

  const addToCart = async (menuItem: MenuItem) => {
    try {
      await api.post('/cart/add_item/', {
        menu_item_id: menuItem.id,
        quantity: 1
      });
      alert(`Added ${menuItem.name} to cart!`);
    } catch (error) {
      console.error('Error adding to cart', error);
      alert('Failed to add to cart. Please ensure you are logged in.');
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">{restaurantName} - Menu</h1>

      {menu.length === 0 ? (
        <p>No menu items available.</p>
      ) : (
        menu.map((section) => (
          <div key={section.category.id} className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 border-b pb-2">{section.category.name}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {section.items.map((item) => (
                <div key={item.id} className="border rounded-lg p-4 flex flex-col justify-between shadow-sm">
                  <div>
                    {item.image && (
                        <img src={item.image} alt={item.name} className="w-full h-40 object-cover mb-4 rounded" />
                    )}
                    <h3 className="text-lg font-bold">{item.name}</h3>
                    <p className="text-gray-600 text-sm mb-2">{item.description}</p>
                    <p className="text-lg font-bold text-green-600">${item.price}</p>
                  </div>
                  <button
                    onClick={() => addToCart(item)}
                    className="mt-4 bg-green-500 text-white px-4 py-2 rounded w-full hover:bg-green-600"
                  >
                    Add to Cart
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default RestaurantDetail;
