import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import RestaurantList from './pages/RestaurantList';
import RestaurantDetail from './pages/RestaurantDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderHistory from './pages/OrderHistory';
import Favorites from './pages/Favorites';
import Profile from './pages/Profile';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow p-4 mb-4">
          <div className="container mx-auto flex justify-between items-center">
            <Link to="/" className="text-2xl font-bold text-orange-500">FoodDelivery</Link>
            <div className="space-x-4">
              <Link to="/" className="text-gray-600 hover:text-orange-500">Restaurants</Link>
              <Link to="/favorites" className="text-gray-600 hover:text-orange-500">Favorites</Link>
              <Link to="/cart" className="text-gray-600 hover:text-orange-500">Cart</Link>
              <Link to="/orders" className="text-gray-600 hover:text-orange-500">Orders</Link>
              <Link to="/profile" className="text-gray-600 hover:text-orange-500">Profile</Link>
              <Link to="/login" className="text-gray-600 hover:text-orange-500">Login</Link>
            </div>
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<RestaurantList />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/restaurant/:id" element={<RestaurantDetail />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<OrderHistory />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
