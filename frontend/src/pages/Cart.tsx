import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

interface CartItem {
  id: number;
  menu_item: {
    id: number;
    name: string;
    price: number;
    restaurant: number;
  };
  quantity: number;
}

interface CartData {
  id: number;
  items: CartItem[];
  total_price: number;
}

const Cart: React.FC = () => {
  const [cart, setCart] = useState<CartData | null>(null);
  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      const response = await api.get('/cart/');
      // Cart viewset returns a list because it's a modelviewset, but we override get_object.
      // However, `list` action might return all carts for user?
      // In our viewset logic: get_queryset returns filter(user=user).
      // If we call `/cart/`, it lists carts. Since it's OneToOne effectively (enforced by get_object logic in other methods),
      // we should probably check if it returns a list or object.
      // Standard ModelViewSet list returns [cart].
      if (Array.isArray(response.data) && response.data.length > 0) {
          setCart(response.data[0]);
      } else if (Array.isArray(response.data) && response.data.length === 0) {
          // If empty list, maybe create one? Or handle empty.
          // The detail actions use get_object which does get_or_create.
          // Let's trigger a detail action or just handle empty.
          // Actually, let's just show empty.
          setCart(null);
      } else {
           setCart(response.data);
      }
    } catch (error) {
      console.error('Error fetching cart', error);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const updateQuantity = async (itemId: number, newQuantity: number) => {
      // Since our API only has add_item (increments) and remove_item (delete),
      // full update might need a new endpoint or logic.
      // For simplicity, we'll just implement remove for now or clear.
      // Let's stick to "Remove" and "Add more" logic via existing endpoints if needed.
      // But re-reading the view, `add_item` ADDS quantity.
      // So to set exact quantity, we might need a `update_item` endpoint.
      // I'll skip complex quantity update for now and just allow removing items.
      console.log("Update quantity not fully implemented yet");
  };

  const removeItem = async (menuItemId: number) => {
      try {
          await api.post('/cart/remove_item/', { menu_item_id: menuItemId });
          fetchCart();
      } catch (error) {
          console.error("Error removing item", error);
      }
  };

  const clearCart = async () => {
      try {
          await api.post('/cart/clear/');
          fetchCart();
      } catch (error) {
          console.error("Error clearing cart", error);
      }
  }

  const proceedToCheckout = () => {
      navigate('/checkout');
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
        <div className="container mx-auto p-4">
            <h1 className="text-3xl font-bold mb-6">Your Cart</h1>
            <p>Your cart is empty.</p>
        </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Your Cart</h1>
      <div className="bg-white rounded shadow p-6">
        {cart.items.map((item) => (
            <div key={item.id} className="flex justify-between items-center border-b py-4">
                <div>
                    <h3 className="text-xl font-bold">{item.menu_item.name}</h3>
                    <p className="text-gray-600">Quantity: {item.quantity}</p>
                    <p className="text-gray-600">Price: ${item.menu_item.price}</p>
                </div>
                <div>
                    <p className="font-bold text-lg">${(item.menu_item.price * item.quantity).toFixed(2)}</p>
                    <button
                        onClick={() => removeItem(item.menu_item.id)}
                        className="text-red-500 hover:text-red-700 text-sm mt-2"
                    >
                        Remove
                    </button>
                </div>
            </div>
        ))}
        <div className="mt-6 flex justify-between items-center">
            <h2 className="text-2xl font-bold">Total: ${cart.total_price}</h2>
            <div>
                <button onClick={clearCart} className="text-red-500 mr-4">Clear Cart</button>
                <button onClick={proceedToCheckout} className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600">
                    Checkout
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
