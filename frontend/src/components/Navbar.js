import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
    const { authTokens, logout } = useAuth();

    return (
        <nav>
            <h1>HopeHands</h1>
            <ul>
                {authTokens ? (
                    <>
                        <li><Link to="/">Volunteers</Link></li>
                        <li><Link to="/bulk-import">Bulk Import</Link></li>
                        <li><button onClick={logout}>Logout</button></li>
                    </>
                ) : (
                    <>
                        <li><Link to="/login">Login</Link></li>
                        <li><Link to="/add-volunteer">Apply to Volunteer</Link></li>
                    </>
                )}
            </ul>
        </nav>
    );
};

export default Navbar;
