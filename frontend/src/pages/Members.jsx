import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Members = () => {
    const [groups, setGroups] = useState([]);
    const [selectedGroupId, setSelectedGroupId] = useState(null);
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchGroups();
    }, []);

    useEffect(() => {
        if (selectedGroupId) {
            fetchMembers(selectedGroupId);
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

    const fetchMembers = async (groupId) => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`http://localhost:3000/api/groups/${groupId}/members`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMembers(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-3xl font-bold mb-8">Community Members</h1>

            {/* Group Selector */}
            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Group</label>
                <select
                    className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                    value={selectedGroupId || ''}
                    onChange={(e) => setSelectedGroupId(e.target.value)}
                >
                    {groups.map(g => (
                        <option key={g.id} value={g.id}>{g.name}</option>
                    ))}
                </select>
            </div>

            {/* Members List */}
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <ul className="divide-y divide-gray-200">
                    {members.map((member) => (
                        <li key={member.id}>
                            <div className="px-4 py-4 flex items-center sm:px-6">
                                <div className="min-w-0 flex-1 flex items-center">
                                    <div className="flex-shrink-0">
                                        {member.avatarUrl ? (
                                            <img className="h-12 w-12 rounded-full" src={member.avatarUrl} alt="" />
                                        ) : (
                                            <div className="h-12 w-12 rounded-full bg-gray-300 flex items-center justify-center text-xl font-bold text-white">
                                                {member.name?.[0] || 'U'}
                                            </div>
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1 px-4 md:grid md:grid-cols-2 md:gap-4">
                                        <div>
                                            <p className="text-sm font-medium text-blue-600 truncate">{member.name}</p>
                                            <p className="mt-1 flex items-center text-sm text-gray-500">
                                                <span className="truncate">{member.email}</span>
                                            </p>
                                        </div>
                                        <div className="hidden md:block">
                                            <div>
                                                <p className="text-sm text-gray-900">
                                                    Joined on <time dateTime={member.joinedAt}>{new Date(member.joinedAt).toLocaleDateString()}</time>
                                                </p>
                                                <p className="mt-1 text-sm text-gray-500 capitalize">
                                                    {member.role.toLowerCase()}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </li>
                    ))}
                    {members.length === 0 && !loading && (
                        <li className="px-4 py-4 text-center text-gray-500">No members found in this group.</li>
                    )}
                </ul>
            </div>
        </div>
    );
};

export default Members;
