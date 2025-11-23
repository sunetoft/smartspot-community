const hubspot = require('@hubspot/api-client');
const prisma = require('../prisma');

const hubspotClient = new hubspot.Client();

const install = (req, res) => {
    const scopes = 'crm.objects.contacts.read crm.objects.contacts.write timeline';
    const redirectUri = process.env.HUBSPOT_REDIRECT_URI;
    const uri = hubspotClient.oauth.getAuthorizationUrl(
        process.env.HUBSPOT_CLIENT_ID,
        redirectUri,
        scopes
    );
    res.redirect(uri);
};

const callback = async (req, res) => {
    const { code } = req.query;
    try {
        const tokenResponse = await hubspotClient.oauth.tokensApi.createToken(
            'authorization_code',
            code,
            process.env.HUBSPOT_REDIRECT_URI,
            process.env.HUBSPOT_CLIENT_ID,
            process.env.HUBSPOT_CLIENT_SECRET
        );

        const { accessToken, refreshToken, expiresIn } = tokenResponse;

        // In a real app, store these tokens securely associated with the Portal ID.
        // For this MVP, we'll just log them and set them in the process for immediate use.
        console.log('[OAuth] Tokens received:', tokenResponse);
        process.env.HUBSPOT_ACCESS_TOKEN = accessToken;

        // Redirect to frontend success page
        res.redirect('http://localhost:5173/login?installed=true&message=Successfully%20connected%20to%20HubSpot!');
    } catch (error) {
        console.error('[OAuth] Error:', error.message);
        res.status(500).send('Installation failed');
    }
};

module.exports = {
    install,
    callback,
};
