import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { Link } from 'react-router-dom';

const VolunteerList = () => {
    const [volunteers, setVolunteers] = useState([]);

    useEffect(() => {
        const fetchVolunteers = async () => {
            try {
                const response = await axiosInstance.get('/volunteers/');
                setVolunteers(response.data);
            } catch (error) {
                console.error('Error fetching volunteers:', error);
            }
        };
        fetchVolunteers();
    }, []);

    const handleDelete = async (id) => {
        try {
            await axiosInstance.delete(`/volunteers/${id}/`);
            setVolunteers(volunteers.filter(volunteer => volunteer.id !== id));
        } catch (error) {
            console.error('Error deleting volunteer:', error);
        }
    };

    return (
        <div>
            <h2>Volunteer List</h2>
            <Link to="/add-volunteer">Add Volunteer</Link>
            <table>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {volunteers.map(volunteer => (
                        <tr key={volunteer.id}>
                            <td>{volunteer.first_name} {volunteer.last_name}</td>
                            <td>{volunteer.email}</td>
                            <td>{volunteer.application_status}</td>
                            <td>
                                <Link to={`/volunteers/${volunteer.id}`}>View</Link>
                                <Link to={`/edit-volunteer/${volunteer.id}`}>Edit</Link>
                                <button onClick={() => handleDelete(volunteer.id)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default VolunteerList;
