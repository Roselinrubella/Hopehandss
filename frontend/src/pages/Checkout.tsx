import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

const Checkout: React.FC = () => {
    const [address, setAddress] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [cartItems, setCartItems] = useState<any[]>([]);

    // We need to know which restaurant the items belong to.
    // Assuming all items in cart are from same restaurant (enforced or assumed).
    // Or we pick the first one.
    const [restaurantId, setRestaurantId] = useState<number | null>(null);

    useEffect(() => {
        const fetchCart = async () => {
            try {
                const response = await api.get('/cart/');
                let items = [];
                if (Array.isArray(response.data) && response.data.length > 0) {
                     items = response.data[0].items;
                } else if (!Array.isArray(response.data)) {
                     items = response.data.items;
                }

                setCartItems(items);
                if (items.length > 0) {
                    setRestaurantId(items[0].menu_item.restaurant);
                }
            } catch (error) {
                console.error("Error fetching cart", error);
            }
        };
        fetchCart();
    }, []);

    const handleCheckout = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!restaurantId) {
            alert("Cart is empty or invalid.");
            return;
        }

        setLoading(true);
        try {
            // Mock payment processing
            await new Promise(resolve => setTimeout(resolve, 1000));

            await api.post('/orders/', {
                restaurant: restaurantId,
                delivery_address: address
            });

            alert("Order placed successfully!");
            navigate('/orders');
        } catch (error) {
            console.error("Checkout failed", error);
            alert("Checkout failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (cartItems.length === 0) {
        return <div className="p-8">Cart is empty.</div>
    }

    return (
        <div className="container mx-auto p-4 flex justify-center">
            <div className="w-full max-w-md bg-white p-8 rounded shadow-md">
                <h1 className="text-2xl font-bold mb-6">Checkout</h1>
                <form onSubmit={handleCheckout}>
                    <div className="mb-4">
                        <label className="block text-gray-700 mb-2">Delivery Address</label>
                        <textarea
                            className="w-full border p-2 rounded"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            required
                            rows={3}
                        />
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700 mb-2">Payment Details</label>
                        <div className="border p-4 rounded bg-gray-50 text-gray-500">
                            Mock Stripe Element would go here.
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600 ${loading ? 'opacity-50' : ''}`}
                    >
                        {loading ? 'Processing...' : 'Place Order'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Checkout;
