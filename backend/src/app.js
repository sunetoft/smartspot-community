const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

app.use(cors({
    origin: ['http://localhost:5173', 'https://app.hubspot.com', 'https://app-eu1.hubspot.com'],
    credentials: true
}));
app.use(express.json());

app.get('/', (req, res) => {
    res.send('SmartSpot Community API');
});

// Routes will be imported here
const groupsRoutes = require('./routes/groups');
const invitationsRoutes = require('./routes/invitations');
const authRoutes = require('./routes/auth');
const postsRoutes = require('./routes/posts');
const oauthRoutes = require('./routes/oauth');
const topicsRoutes = require('./routes/topics');
app.use('/api/groups', groupsRoutes);
app.use('/api/invitations', invitationsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/topics', topicsRoutes);
app.use('/oauth', oauthRoutes);

module.exports = app;
