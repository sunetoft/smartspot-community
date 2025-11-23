const prisma = require('../prisma');

const getTopics = async (req, res) => {
    const { groupId } = req.params;
    try {
        const topics = await prisma.topic.findMany({
            where: { groupId: parseInt(groupId) },
            include: {
                _count: {
                    select: { posts: true, subscriptions: true }
                }
            }
        });
        res.json(topics);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch topics' });
    }
};

const getTopic = async (req, res) => {
    const { id } = req.params;
    try {
        const topic = await prisma.topic.findUnique({
            where: { id: parseInt(id) },
            include: {
                group: true
            }
        });
        if (!topic) return res.status(404).json({ error: 'Topic not found' });
        res.json(topic);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch topic' });
    }
};

const createTopic = async (req, res) => {
    const { groupId } = req.params;
    const { name, description } = req.body;
    const userId = req.user.userId;

    try {
        // Check permissions: Creator (Group Admin) or Hubspot Admin
        // We assume Group Admin is sufficient.
        const membership = await prisma.groupMember.findUnique({
            where: {
                userId_groupId: {
                    userId: userId,
                    groupId: parseInt(groupId)
                }
            }
        });

        if (!membership || membership.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Only group admins can create topics' });
        }

        const topic = await prisma.topic.create({
            data: {
                name,
                description,
                groupId: parseInt(groupId),
                creatorId: userId
            }
        });
        res.status(201).json(topic);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create topic' });
    }
};

const updateTopic = async (req, res) => {
    const { id } = req.params;
    const { name, description } = req.body;
    const userId = req.user.userId;

    try {
        const topic = await prisma.topic.findUnique({ where: { id: parseInt(id) } });
        if (!topic) return res.status(404).json({ error: 'Topic not found' });

        // Check permissions
        const membership = await prisma.groupMember.findUnique({
            where: {
                userId_groupId: {
                    userId: userId,
                    groupId: topic.groupId
                }
            }
        });

        if (!membership || membership.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Only group admins can update topics' });
        }

        const updatedTopic = await prisma.topic.update({
            where: { id: parseInt(id) },
            data: { name, description }
        });
        res.json(updatedTopic);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update topic' });
    }
};

const deleteTopic = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.userId;

    try {
        const topic = await prisma.topic.findUnique({ where: { id: parseInt(id) } });
        if (!topic) return res.status(404).json({ error: 'Topic not found' });

        // Check permissions
        const membership = await prisma.groupMember.findUnique({
            where: {
                userId_groupId: {
                    userId: userId,
                    groupId: topic.groupId
                }
            }
        });

        if (!membership || membership.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Only group admins can delete topics' });
        }

        await prisma.topic.delete({ where: { id: parseInt(id) } });
        res.status(204).send();
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to delete topic' });
    }
};

const subscribeTopic = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.userId;

    try {
        await prisma.topicSubscription.create({
            data: {
                userId,
                topicId: parseInt(id)
            }
        });
        res.status(201).json({ message: 'Subscribed' });
    } catch (error) {
        // Ignore unique constraint error
        if (error.code === 'P2002') return res.status(200).json({ message: 'Already subscribed' });
        console.error(error);
        res.status(500).json({ error: 'Failed to subscribe' });
    }
};

const unsubscribeTopic = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.userId;

    try {
        await prisma.topicSubscription.delete({
            where: {
                userId_topicId: {
                    userId,
                    topicId: parseInt(id)
                }
            }
        });
        res.status(200).json({ message: 'Unsubscribed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to unsubscribe' });
    }
};

const getTopicPosts = async (req, res) => {
    const { id } = req.params;
    try {
        const posts = await prisma.post.findMany({
            where: { topicId: parseInt(id) },
            include: {
                author: {
                    select: { name: true, avatarUrl: true }
                },
                _count: {
                    select: { comments: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(posts);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch posts' });
    }
};

module.exports = {
    getTopics,
    getTopic,
    createTopic,
    updateTopic,
    deleteTopic,
    subscribeTopic,
    unsubscribeTopic,
    getTopicPosts
};
