const prisma = require('../prisma');
const crypto = require('crypto');

// Mock Email Service
const sendInvitationEmail = async (email, token, groupName) => {
    const inviteLink = `http://localhost:5173/accept-invite?token=${token}`;
    console.log(`[EMAIL SERVICE] Sending invitation to ${email}`);
    console.log(`[EMAIL SERVICE] Subject: Join ${groupName} on SmartSpot Community`);
    console.log(`[EMAIL SERVICE] Link: ${inviteLink}`);
    return true;
};

const createInvitation = async (req, res) => {
    const { email, groupId, hubspotContactId } = req.body;

    try {
        const group = await prisma.group.findUnique({ where: { id: parseInt(groupId) } });
        if (!group) return res.status(404).json({ error: 'Group not found' });

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            // Check if already member
            const member = await prisma.groupMember.findUnique({
                where: { userId_groupId: { userId: existingUser.id, groupId: parseInt(groupId) } }
            });
            if (member) return res.status(400).json({ error: 'User is already a member of this group' });
        }

        const token = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry

        const invitation = await prisma.invitation.create({
            data: {
                email,
                groupId: parseInt(groupId),
                token,
                expiresAt,
                status: 'PENDING',
            },
        });

        await sendInvitationEmail(email, token, group.name);

        res.status(201).json(invitation);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create invitation' });
    }
};

const verifyInvitation = async (req, res) => {
    const { token } = req.query;
    try {
        const invitation = await prisma.invitation.findUnique({
            where: { token },
            include: { group: true },
        });

        if (!invitation) return res.status(404).json({ error: 'Invalid token' });
        if (invitation.expiresAt < new Date()) return res.status(400).json({ error: 'Invitation expired' });
        if (invitation.status !== 'PENDING') return res.status(400).json({ error: 'Invitation already used' });

        res.json(invitation);
    } catch (error) {
        res.status(500).json({ error: 'Failed to verify invitation' });
    }
};

module.exports = {
    createInvitation,
    verifyInvitation,
};
