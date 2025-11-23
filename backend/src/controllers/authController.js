const prisma = require('../prisma');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const hubspotService = require('../services/hubspot');

const register = async (req, res) => {
    const { token, email, password, name } = req.body;

    try {
        // Verify invitation
        const invitation = await prisma.invitation.findUnique({ where: { token } });
        if (!invitation || invitation.email !== email) {
            return res.status(400).json({ error: 'Invalid invitation' });
        }
        if (invitation.status !== 'PENDING') return res.status(400).json({ error: 'Invitation already used' });

        // Create User
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
            },
        });

        // Add to Group
        await prisma.groupMember.create({
            data: {
                userId: user.id,
                groupId: invitation.groupId,
            },
        });

        // Update Invitation
        await prisma.invitation.update({
            where: { id: invitation.id },
            data: { status: 'ACCEPTED' },
        });

        // Generate JWT
        const jwtToken = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });

        // Trigger HubSpot Timeline Event
        // In a real app, we would fetch the HubSpot Contact ID associated with this email
        // const contact = await hubspotClient.crm.contacts.basicApi.getById(...)
        // For now, we'll skip the actual API call if we don't have the ID, 
        // but we can log it.
        console.log(`[HubSpot] User ${email} registered. Triggering timeline event...`);
        // await hubspotService.createTimelineEvent(contactId, 'joined_community', 'Joined Community', `Joined group via invitation`);

        res.status(201).json({ user, token: jwtToken });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Registration failed' });
    }
};

const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return res.status(401).json({ error: 'Invalid credentials' });

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.json({ user, token });
    } catch (error) {
        res.status(500).json({ error: 'Login failed' });
    }
};

module.exports = {
    register,
    login,
};
