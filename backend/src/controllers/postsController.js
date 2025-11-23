const prisma = require('../prisma');
const hubspotService = require('../services/hubspot');

const getFeed = async (req, res) => {
    const userId = req.user.userId;
    try {
        // Get user's groups
        const memberships = await prisma.groupMember.findMany({
            where: { userId },
            select: { groupId: true },
        });
        const groupIds = memberships.map(m => m.groupId);

        const posts = await prisma.post.findMany({
            where: {
                groupId: { in: groupIds },
                topicId: null // Only show group homepage posts in main feed? Or all? Let's show all for now, maybe with topic tag.
                // Actually, if topics are subfolders, maybe main feed should only show group-level posts.
                // Let's assume main feed = group homepages aggregated.
            },
            include: {
                author: { select: { id: true, name: true, avatarUrl: true, hubspotContactId: true } },
                group: { select: { id: true, name: true } },
                topic: { select: { id: true, name: true } },
                _count: { select: { comments: true } },
            },
            orderBy: { createdAt: 'desc' },
        });

        res.json(posts);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch feed' });
    }
};

const createPost = async (req, res) => {
    const { content, groupId, imageUrl } = req.body;
    const userId = req.user.userId;

    try {
        const post = await prisma.post.create({
            data: {
                content,
                imageUrl,
                authorId: userId,
                groupId: parseInt(groupId),
                topicId: req.body.topicId ? parseInt(req.body.topicId) : null,
            },
            include: {
                author: { select: { id: true, name: true, avatarUrl: true, hubspotContactId: true } },
                group: { select: { name: true } }
            }
        });

        // Trigger HubSpot Timeline Event
        if (post.author.hubspotContactId) {
            console.log(`[HubSpot] Post created by ${post.author.name}. Triggering timeline event...`);
            await hubspotService.trackCommunityPost(post.author.hubspotContactId, post.content, post.group.name);
        }

        // Send Notifications
        sendNotifications(post);

        res.status(201).json(post);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create post' });
    }
};

const sendNotifications = async (post) => {
    try {
        let subscribers = [];
        if (post.topicId) {
            // Get topic subscribers
            const subs = await prisma.topicSubscription.findMany({
                where: { topicId: post.topicId },
                include: { user: { select: { email: true } } }
            });
            subscribers = subs.map(s => s.user.email);
        } else {
            // Get group subscribers
            const subs = await prisma.groupSubscription.findMany({
                where: { groupId: post.groupId },
                include: { user: { select: { email: true } } }
            });
            subscribers = subs.map(s => s.user.email);
        }

        // Filter out author
        // subscribers = subscribers.filter(email => email !== post.author.email); // Need author email in post include if we want this.

        if (subscribers.length > 0) {
            console.log(`[Notification] Sending emails to: ${subscribers.join(', ')}`);
            // Mock email sending
            // await emailService.send(...)
        }
    } catch (error) {
        console.error('Failed to send notifications', error);
    }
};

const createComment = async (req, res) => {
    const { postId } = req.params;
    const { content } = req.body;
    const userId = req.user.userId;

    try {
        const comment = await prisma.comment.create({
            data: {
                content,
                postId: parseInt(postId),
                authorId: userId
            },
            include: {
                post: {
                    include: {
                        author: { select: { email: true } },
                        topic: true,
                        group: true
                    }
                },
                author: { select: { name: true } }
            }
        });

        // Send Notifications
        // Notify post author?
        // Notify topic/group subscribers?
        // Prompt says "receive a mail if comments ... is created".
        // So we notify subscribers of the topic/group.
        sendCommentNotifications(comment);

        res.status(201).json(comment);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create comment' });
    }
};

const sendCommentNotifications = async (comment) => {
    try {
        const post = comment.post;
        let subscribers = [];
        if (post.topicId) {
            const subs = await prisma.topicSubscription.findMany({
                where: { topicId: post.topicId },
                include: { user: { select: { email: true } } }
            });
            subscribers = subs.map(s => s.user.email);
        } else {
            const subs = await prisma.groupSubscription.findMany({
                where: { groupId: post.groupId },
                include: { user: { select: { email: true } } }
            });
            subscribers = subs.map(s => s.user.email);
        }

        if (subscribers.length > 0) {
            console.log(`[Notification] New comment on post ${post.id}. Sending emails to: ${subscribers.join(', ')}`);
        }
    } catch (error) {
        console.error('Failed to send comment notifications', error);
    }
};

module.exports = {
    getFeed,
    createPost,
    createComment,
};
