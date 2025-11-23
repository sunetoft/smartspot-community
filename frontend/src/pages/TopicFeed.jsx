import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';

const TopicFeed = () => {
    const { id } = useParams();
    const [topic, setTopic] = useState(null);
    const [posts, setPosts] = useState([]);
    const [newPost, setNewPost] = useState('');
    const [subscribed, setSubscribed] = useState(false); // Need to check subscription status

    useEffect(() => {
        fetchTopic();
        fetchPosts();
        // checkSubscription(); // TODO: Implement check
    }, [id]);

    const fetchTopic = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`http://localhost:3000/api/topics/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTopic(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchPosts = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`http://localhost:3000/api/topics/${id}/posts`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPosts(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handlePost = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:3000/api/posts', {
                content: newPost,
                groupId: topic.groupId,
                topicId: topic.id
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNewPost('');
            fetchPosts();
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubscribe = async () => {
        try {
            const token = localStorage.getItem('token');
            if (subscribed) {
                await axios.delete(`http://localhost:3000/api/topics/${id}/subscribe`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setSubscribed(false);
            } else {
                await axios.post(`http://localhost:3000/api/topics/${id}/subscribe`, {}, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setSubscribed(true);
            }
        } catch (err) {
            console.error(err);
        }
    };

    if (!topic) return <div>Loading...</div>;

    return (
        <div className="max-w-2xl mx-auto py-8">
            <div className="flex justify-between items-start mb-8">
                <div>
                    <h1 className="text-3xl font-bold">{topic.name}</h1>
                    <p className="text-gray-500">{topic.description}</p>
                </div>
                <button
                    onClick={handleSubscribe}
                    className={`px-4 py-2 rounded ${subscribed ? 'bg-gray-200 text-gray-700' : 'bg-blue-600 text-white'}`}
                >
                    {subscribed ? 'Unsubscribe' : 'Subscribe'}
                </button>
            </div>

            {/* Post Creator */}
            <div className="bg-white p-4 rounded shadow mb-8">
                <form onSubmit={handlePost}>
                    <textarea
                        className="w-full p-2 border rounded mb-2 resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        rows="3"
                        placeholder={`Post to ${topic.name}...`}
                        value={newPost}
                        onChange={(e) => setNewPost(e.target.value)}
                    />
                    <div className="flex justify-end">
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
                                    {new Date(post.createdAt).toLocaleDateString()}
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
            alert('Comment added!');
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

export default TopicFeed;
