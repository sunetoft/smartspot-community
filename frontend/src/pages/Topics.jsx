import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Topics = () => {
    const [groups, setGroups] = useState([]);
    const [selectedGroupId, setSelectedGroupId] = useState(null);
    const [topics, setTopics] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newTopicName, setNewTopicName] = useState('');
    const [newTopicDesc, setNewTopicDesc] = useState('');

    useEffect(() => {
        fetchGroups();
    }, []);

    useEffect(() => {
        if (selectedGroupId) {
            fetchTopics(selectedGroupId);
        }
    }, [selectedGroupId]);

    const fetchGroups = async () => {
        try {
            const res = await axios.get('http://localhost:3000/api/groups');
            setGroups(res.data);
            if (res.data.length > 0) setSelectedGroupId(res.data[0].id);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchTopics = async (groupId) => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`http://localhost:3000/api/groups/${groupId}/topics`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTopics(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTopic = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post(`http://localhost:3000/api/groups/${selectedGroupId}/topics`, {
                name: newTopicName,
                description: newTopicDesc
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setShowCreateModal(false);
            setNewTopicName('');
            setNewTopicDesc('');
            fetchTopics(selectedGroupId);
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to create topic');
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">Topics</h1>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    Create Topic
                </button>
            </div>

            {/* Group Selector */}
            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Group</label>
                <select
                    className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                    value={selectedGroupId || ''}
                    onChange={(e) => setSelectedGroupId(parseInt(e.target.value))}
                >
                    {groups.map(g => (
                        <option key={g.id} value={g.id}>{g.name}</option>
                    ))}
                </select>
            </div>

            {/* Topics List */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {topics.map((topic) => (
                    <Link key={topic.id} to={`/topics/${topic.id}`} className="block">
                        <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow duration-200">
                            <div className="px-4 py-5 sm:p-6">
                                <h3 className="text-lg font-medium text-gray-900 truncate">{topic.name}</h3>
                                <p className="mt-1 text-sm text-gray-500 line-clamp-2">{topic.description}</p>
                                <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
                                    <span>{topic._count?.posts || 0} posts</span>
                                    <span>{topic._count?.subscriptions || 0} subscribers</span>
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
                {topics.length === 0 && !loading && (
                    <div className="col-span-full text-center text-gray-500 py-8">
                        No topics found. Create one to get started!
                    </div>
                )}
            </div>

            {/* Create Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <h2 className="text-xl font-bold mb-4">Create New Topic</h2>
                        <form onSubmit={handleCreateTopic}>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">Name</label>
                                <input
                                    type="text"
                                    required
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    value={newTopicName}
                                    onChange={(e) => setNewTopicName(e.target.value)}
                                />
                            </div>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">Description</label>
                                <textarea
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    rows="3"
                                    value={newTopicDesc}
                                    onChange={(e) => setNewTopicDesc(e.target.value)}
                                />
                            </div>
                            <div className="flex justify-end space-x-3">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                                >
                                    Create
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Topics;
