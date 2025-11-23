import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, useSearchParams } from 'react-router-dom';

const AcceptInvite = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: '',
        password: '',
    });
    const [error, setError] = useState('');

    // In a real app, we would verify the token on mount to get the email
    // For now, we'll just ask for the details

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // We need the email associated with the token. 
            // Ideally, we fetch the invitation details first.
            // For this MVP, let's assume we verify the token and get the email back, 
            // or we ask the user to confirm their email.
            // Let's do a quick verify call first.

            const verifyRes = await axios.get(`http://localhost:3000/api/invitations/verify?token=${token}`);
            const email = verifyRes.data.email;

            const res = await axios.post('http://localhost:3000/api/auth/register', {
                token,
                email,
                name: formData.name,
                password: formData.password,
            });

            localStorage.setItem('token', res.data.token);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed');
        }
    };

    if (!token) return <div>Invalid Invitation Link</div>;

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="p-8 bg-white rounded shadow-md w-96">
                <h2 className="mb-6 text-2xl font-bold text-center">Join the Community</h2>
                {error && <div className="mb-4 text-red-500 text-sm">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-bold text-gray-700">Full Name</label>
                        <input
                            type="text"
                            className="w-full px-3 py-2 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                    </div>
                    <div className="mb-6">
                        <label className="block mb-2 text-sm font-bold text-gray-700">Set Password</label>
                        <input
                            type="password"
                            className="w-full px-3 py-2 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full px-4 py-2 font-bold text-white bg-blue-500 rounded hover:bg-blue-700 focus:outline-none focus:shadow-outline"
                    >
                        Join Community
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AcceptInvite;
