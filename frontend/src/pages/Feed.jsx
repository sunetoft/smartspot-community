import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Feed = () => {
    const [posts, setPosts] = useState([]);
    const [newPost, setNewPost] = useState('');
    // For MVP, we assume the user has at least one group. 
    // Ideally, we'd let them select the group to post to.
    // We'll just fetch the first group for now or hardcode if needed, 
    // but the backend `createPost` needs a groupId.
    // Let's fetch groups first.
    const [groups, setGroups] = useState([]);
    const [selectedGroupId, setSelectedGroupId] = useState(null);
    const [subscribed, setSubscribed] = useState(false);

    useEffect(() => {
        fetchGroups();
        fetchFeed();
    }, []);

    const fetchGroups = async () => {
        // We need an endpoint to get user's groups. 
        // The current `getAllGroups` is for admin. 
        // Let's assume for now we can see all groups or we add a `my-groups` endpoint.
        // For MVP, let's just use the feed which returns mixed posts.
        // But to POST, we need a groupId.
        // Let's add a quick hack to get groups from the feed posts or just list all groups.
        try {
            const res = await axios.get('http://localhost:3000/api/groups');
            setGroups(res.data);
            if (res.data.length > 0) setSelectedGroupId(res.data[0].id);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchFeed = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:3000/api/posts/feed', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPosts(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handlePost = async (e) => {
        e.preventDefault();
        if (!selectedGroupId) return alert('No group selected');

        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:3000/api/posts', {
                content: newPost,
                groupId: selectedGroupId
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNewPost('');
            fetchFeed();
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubscribe = async () => {
        if (!selectedGroupId) return;
        try {
            const token = localStorage.getItem('token');
            if (subscribed) {
                await axios.delete(`http://localhost:3000/api/groups/${selectedGroupId}/subscribe`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setSubscribed(false);
            } else {
                await axios.post(`http://localhost:3000/api/groups/${selectedGroupId}/subscribe`, {}, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setSubscribed(true);
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="max-w-2xl mx-auto py-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-center">Community Feed</h1>
                {selectedGroupId && (
                    <button
                        onClick={handleSubscribe}
                        className={`px-4 py-2 rounded text-sm ${subscribed ? 'bg-gray-200 text-gray-700' : 'bg-blue-600 text-white'}`}
                    >
                        {subscribed ? 'Unsubscribe' : 'Subscribe'}
                    </button>
                )}
            </div>

            {/* Post Creator */}
            <div className="bg-white p-4 rounded shadow mb-8">
                <form onSubmit={handlePost}>
                    <textarea
                        className="w-full p-2 border rounded mb-2 resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        rows="3"
                        placeholder="What's on your mind?"
                        value={newPost}
                        onChange={(e) => setNewPost(e.target.value)}
                    />
                    <div className="flex justify-between items-center">
                        <select
                            className="border rounded p-1 text-sm"
                            value={selectedGroupId || ''}
                            onChange={(e) => setSelectedGroupId(e.target.value)}
                        >
                            {groups.map(g => (
                                <option key={g.id} value={g.id}>{g.name}</option>
                            ))}
                        </select>
                        <button
                            type="submit"
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                            Post
                        </button>
                    </div>
                </form>
            </div>

            {/* Feed */}
            <div className="space-y-6">
                {posts.map(post => (
                    <div key={post.id} className="bg-white p-6 rounded shadow">
                        <div className="flex items-center mb-4">
                            <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center text-xl font-bold text-white mr-3">
                                {post.author.name?.[0] || 'U'}
                            </div>
                            <div>
                                <div className="font-bold">{post.author.name}</div>
                                <div className="text-xs text-gray-500">
                                    {new Date(post.createdAt).toLocaleDateString()} in <span className="font-semibold">{post.group.name}</span>
                                </div>
                            </div>
                        </div>
                        <p className="text-gray-800 mb-4">{post.content}</p>
                        {post.imageUrl && (
                            <img src={post.imageUrl} alt="Post" className="rounded mb-4 max-h-96 w-full object-cover" />
                        )}
                        <div className="border-t pt-2 text-sm text-gray-500">
                            {post._count?.comments || 0} Comments
                        </div>
                        <CommentInput postId={post.id} />
                    </div>
                ))}
            </div>
        </div>
    );
};

const CommentInput = ({ postId }) => {
    const [comment, setComment] = useState('');
    const handleComment = async (e) => {
        e.preventDefault();
        if (!comment.trim()) return;
        try {
            const token = localStorage.getItem('token');
            await axios.post(`http://localhost:3000/api/posts/${postId}/comments`, {
                content: comment
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setComment('');
            alert('Comment added!'); // Simple feedback
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <form onSubmit={handleComment} className="mt-2 flex">
            <input
                type="text"
                className="flex-1 border rounded-l px-2 py-1 text-sm"
                placeholder="Write a comment..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
            />
            <button type="submit" className="bg-blue-600 text-white px-3 py-1 rounded-r text-sm">
                Send
            </button>
        </form>
    );
};

export default Feed;
