import React, { useEffect, useState } from 'react';
import api from '../services/api';

interface UserProfile {
    id: number;
    username: string;
    email: string;
    phone_number: string;
    address: string;
}

const Profile: React.FC = () => {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [address, setAddress] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get('/profile/');
                // API returns object directly from list() in ViewSet due to how I implemented it,
                // actually list() usually returns array.
                // But my viewset implementation: return Response(serializer.data)
                // If it's a ViewSet list method, DRF expects a list.
                // However, I returned a single object.
                // Axios will get that object.
                setProfile(response.data);
                setPhoneNumber(response.data.phone_number);
                setAddress(response.data.address);
            } catch (error) {
                console.error('Error fetching profile', error);
            }
        };
        fetchProfile();
    }, []);

    const updateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await api.post('/profile/', {
                phone_number: phoneNumber,
                address: address
            });
            setProfile(response.data);
            alert('Profile updated successfully!');
        } catch (error) {
            console.error('Error updating profile', error);
            alert('Failed to update profile.');
        }
    };

    if (!profile) return <div className="p-8">Loading...</div>;

    return (
        <div className="container mx-auto p-4 flex justify-center">
            <div className="w-full max-w-md bg-white p-8 rounded shadow-md">
                <h1 className="text-2xl font-bold mb-6">User Profile</h1>
                <div className="mb-4">
                    <label className="block text-gray-700">Username</label>
                    <p className="font-semibold">{profile.username}</p>
                </div>
                <div className="mb-4">
                    <label className="block text-gray-700">Email</label>
                    <p className="font-semibold">{profile.email}</p>
                </div>
                <form onSubmit={updateProfile}>
                    <div className="mb-4">
                        <label className="block text-gray-700">Phone Number</label>
                        <input
                            type="text"
                            className="w-full border p-2 rounded"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                        />
                    </div>
                    <div className="mb-6">
                        <label className="block text-gray-700">Address</label>
                        <textarea
                            className="w-full border p-2 rounded"
                            rows={3}
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600">
                        Update Profile
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Profile;
