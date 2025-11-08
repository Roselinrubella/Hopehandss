import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { useNavigate, useParams } from 'react-router-dom';

const VolunteerForm = () => {
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        phone_number: '',
        address: '',
        skills: '',
        interests: '',
        availability: '',
        application_status: 'pending',
    });
    const navigate = useNavigate();
    const { id } = useParams();

    useEffect(() => {
        if (id) {
            const fetchVolunteer = async () => {
                try {
                    const response = await axiosInstance.get(`/volunteers/${id}/`);
                    setFormData(response.data);
                } catch (error) {
                    console.error('Error fetching volunteer:', error);
                }
            };
            fetchVolunteer();
        }
    }, [id]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (id) {
                await axiosInstance.put(`/volunteers/${id}/`, formData);
            } else {
                await axiosInstance.post('/volunteers/', formData);
            }
            navigate('/');
        } catch (error) {
            console.error('Error saving volunteer:', error);
        }
    };

    return (
        <div>
            <h2>{id ? 'Edit Volunteer' : 'Add Volunteer'}</h2>
            <form onSubmit={handleSubmit}>
                <input type="text" name="first_name" value={formData.first_name} onChange={handleChange} placeholder="First Name" required />
                <input type="text" name="last_name" value={formData.last_name} onChange={handleChange} placeholder="Last Name" required />
                <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email" required />
                <input type="text" name="phone_number" value={formData.phone_number} onChange={handleChange} placeholder="Phone Number" />
                <textarea name="address" value={formData.address} onChange={handleChange} placeholder="Address"></textarea>
                <textarea name="skills" value={formData.skills} onChange={handleChange} placeholder="Skills"></textarea>
                <textarea name="interests" value={formData.interests} onChange={handleChange} placeholder="Interests"></textarea>
                <input type="text" name="availability" value={formData.availability} onChange={handleChange} placeholder="Availability" />
                <select name="application_status" value={formData.application_status} onChange={handleChange}>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                </select>
                <button type="submit">{id ? 'Update' : 'Create'}</button>
            </form>
        </div>
    );
};

export default VolunteerForm;
