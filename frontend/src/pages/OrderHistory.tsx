import React, { useEffect, useState } from 'react';
import api from '../services/api';

interface Order {
    id: number;
    total_amount: number;
    status: string;
    created_at: string;
    restaurant: {
        name: string;
    };
    items: {
        menu_item: {
            name: string;
        };
        quantity: number;
        price: number;
    }[];
}

const OrderHistory: React.FC = () => {
    const [orders, setOrders] = useState<Order[]>([]);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await api.get('/orders/');
                setOrders(response.data);
            } catch (error) {
                console.error("Error fetching orders", error);
            }
        };
        fetchOrders();
    }, []);

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-3xl font-bold mb-6">Order History</h1>
            <div className="space-y-4">
                {orders.map((order) => (
                    <div key={order.id} className="border rounded p-4 bg-white shadow">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h2 className="text-xl font-bold">Order #{order.id}</h2>
                                <p className="text-gray-600">{order.restaurant.name}</p>
                                <p className="text-sm text-gray-500">{new Date(order.created_at).toLocaleString()}</p>
                            </div>
                            <div className="text-right">
                                <span className={`inline-block px-2 py-1 rounded text-sm font-semibold ${
                                    order.status === 'DELIVERED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                    {order.status}
                                </span>
                                <p className="font-bold text-lg mt-2">${order.total_amount}</p>
                            </div>
                        </div>
                        <div className="border-t pt-4">
                            <h3 className="font-semibold mb-2">Items:</h3>
                            <ul className="list-disc list-inside">
                                {order.items.map((item, idx) => (
                                    <li key={idx} className="text-gray-700">
                                        {item.quantity} x {item.menu_item.name} (${item.price})
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                ))}
                {orders.length === 0 && <p>No past orders found.</p>}
            </div>
        </div>
    );
};

export default OrderHistory;
