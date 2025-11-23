const prisma = require('../prisma');

const getAllGroups = async (req, res) => {
    try {
        const groups = await prisma.group.findMany({
            include: {
                _count: {
                    select: { members: true, posts: true },
                },
            },
        });
        res.json(groups);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch groups' });
    }
};

const createGroup = async (req, res) => {
    const { name, description, imageUrl } = req.body;
    try {
        const group = await prisma.group.create({
            data: {
                name,
                description,
                imageUrl,
            },
        });
        res.status(201).json(group);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create group' });
    }
};

const updateGroup = async (req, res) => {
    const { id } = req.params;
    const { name, description, imageUrl } = req.body;
    try {
        const group = await prisma.group.update({
            where: { id: parseInt(id) },
            data: {
                name,
                description,
                imageUrl,
            },
        });
        res.json(group);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update group' });
    }
};

const deleteGroup = async (req, res) => {
    const { id } = req.params;
    try {
        await prisma.group.delete({
            where: { id: parseInt(id) },
        });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete group' });
    }
};

const getAnalytics = async (req, res) => {
    try {
        const totalGroups = await prisma.group.count();
        const totalUsers = await prisma.user.count();
        const totalPosts = await prisma.post.count();

        // Mock daily active users for the chart
        const dailyActiveUsers = [
            { date: '2023-10-01', count: 12 },
            { date: '2023-10-02', count: 15 },
            { date: '2023-10-03', count: 10 },
            { date: '2023-10-04', count: 22 },
            { date: '2023-10-05', count: 30 },
        ];

        res.json({
            totalGroups,
            totalUsers,
            totalPosts,
            dailyActiveUsers
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch analytics' });
    }
};

const getGroupMembers = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.userId;

    try {
        // Check if user is a member of the group
        const isMember = await prisma.groupMember.findUnique({
            where: {
                userId_groupId: {
                    userId: userId,
                    groupId: parseInt(id)
                }
            }
        });

        if (!isMember) {
            return res.status(403).json({ error: 'Access denied. You are not a member of this group.' });
        }

        const groupMembers = await prisma.groupMember.findMany({
            where: { groupId: parseInt(id) },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        avatarUrl: true,
                        email: true,
                    }
                }
            }
        });
        // Flatten the response to return a list of users with role
        const members = groupMembers.map(gm => ({
            ...gm.user,
            role: gm.role,
            joinedAt: gm.joinedAt
        }));
        res.json(members);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch group members' });
    }
};

const subscribeGroup = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.userId;

    try {
        await prisma.groupSubscription.create({
            data: {
                userId,
                groupId: parseInt(id)
            }
        });
        res.status(201).json({ message: 'Subscribed' });
    } catch (error) {
        if (error.code === 'P2002') return res.status(200).json({ message: 'Already subscribed' });
        console.error(error);
        res.status(500).json({ error: 'Failed to subscribe' });
    }
};

const unsubscribeGroup = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.userId;

    try {
        await prisma.groupSubscription.delete({
            where: {
                userId_groupId: {
                    userId,
                    groupId: parseInt(id)
                }
            }
        });
        res.status(200).json({ message: 'Unsubscribed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to unsubscribe' });
    }
};

module.exports = {
    getAllGroups,
    createGroup,
    updateGroup,
    deleteGroup,
    getAnalytics,
    getGroupMembers,
    subscribeGroup,
    unsubscribeGroup,
};
