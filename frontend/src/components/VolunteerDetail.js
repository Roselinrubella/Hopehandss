import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { useParams, useNavigate } from 'react-router-dom';

const VolunteerDetail = () => {
    const [volunteer, setVolunteer] = useState(null);
    const { id } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchVolunteer = async () => {
            try {
                const response = await axiosInstance.get(`/volunteers/${id}/`);
                setVolunteer(response.data);
            } catch (error) {
                console.error('Error fetching volunteer:', error);
            }
        };
        fetchVolunteer();
    }, [id]);

    const handleStatusChange = async (status) => {
        try {
            await axiosInstance.patch(`/volunteers/${id}/`, { application_status: status });
            setVolunteer({ ...volunteer, application_status: status });
        } catch (error) {
            console.error('Error updating volunteer status:', error);
        }
    };

    if (!volunteer) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <h2>{volunteer.first_name} {volunteer.last_name}</h2>
            <p><strong>Email:</strong> {volunteer.email}</p>
            <p><strong>Phone:</strong> {volunteer.phone_number}</p>
            <p><strong>Address:</strong> {volunteer.address}</p>
            <p><strong>Skills:</strong> {volunteer.skills}</p>
            <p><strong>Interests:</strong> {volunteer.interests}</p>
            <p><strong>Availability:</strong> {volunteer.availability}</p>
            <p><strong>Status:</strong> {volunteer.application_status}</p>

            <div>
                <button onClick={() => handleStatusChange('approved')}>Approve</button>
                <button onClick={() => handleStatusChange('rejected')}>Reject</button>
            </div>
            <button onClick={() => navigate('/')}>Back to List</button>
        </div>
    );
};

export default VolunteerDetail;
