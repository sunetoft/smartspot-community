import React from 'react';
import { useNavigate } from 'react-router-dom';

const Install = () => {
    const navigate = useNavigate();

    const handleSkipOAuth = () => {
        // Since we're using Personal Access Key, we can skip OAuth
        // Just redirect to login with a success message
        navigate('/login?installed=true&message=Using%20Personal%20Access%20Key%20-%20Ready%20to%20use!');
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
            <div className="p-8 bg-white rounded-lg shadow-xl w-96 text-center">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">SmartSpot Community</h1>
                    <p className="text-gray-600">Your app is ready to use!</p>
                </div>

                <div className="mb-6">
                    <svg className="w-20 h-20 mx-auto text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>

                <div className="mb-6 p-4 bg-blue-50 rounded-lg text-sm text-left">
                    <p className="font-semibold mb-2">✓ HubSpot Connected</p>
                    <p className="text-gray-600">Using Personal Access Key authentication</p>
                </div>

                <button
                    onClick={handleSkipOAuth}
                    className="w-full px-6 py-3 font-bold text-white bg-green-600 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-4 focus:ring-green-300 transition-all"
                >
                    Continue to App
                </button>

                <p className="mt-4 text-xs text-gray-500">
                    The CRM card is already deployed to your HubSpot portal
                </p>
            </div>
        </div>
    );
};

export default Install;
