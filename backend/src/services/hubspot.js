const hubspot = require('@hubspot/api-client');

const hubspotClient = new hubspot.Client({ accessToken: process.env.HUBSPOT_ACCESS_TOKEN });

let cachedEventName = null;

const getOrCreateEventDefinition = async () => {
    if (cachedEventName) return cachedEventName;

    const eventName = "community_post";

    try {
        // GET /events/v3/event-definitions
        const getResponse = await hubspotClient.apiRequest({
            method: 'GET',
            path: '/events/v3/event-definitions'
        });

        let body = getResponse.body;
        if (Buffer.isBuffer(body)) {
            body = JSON.parse(body.toString());
        }

        const definitions = body.results || [];
        // Check for name match. The name returned might be fully qualified (pe<portalId>_community_post)
        // or just the name we gave.
        const existing = definitions.find(d => d.name === eventName || (d.fullyQualifiedName && d.fullyQualifiedName.endsWith(`_${eventName}`)));

        if (existing) {
            cachedEventName = existing.fullyQualifiedName;
            return cachedEventName;
        }

        console.log("[HubSpot] Creating new event definition for community_post...");
        const createResponse = await hubspotClient.apiRequest({
            method: 'POST',
            path: '/events/v3/event-definitions',
            body: {
                name: eventName,
                label: "Community Post",
                primaryObject: "CONTACT",
                propertyDefinitions: [
                    { name: "content", label: "Post Content", type: "string" },
                    { name: "group_name", label: "Group Name", type: "string" }
                ]
            }
        });

        let createBody = createResponse.body;
        if (Buffer.isBuffer(createBody)) {
            createBody = JSON.parse(createBody.toString());
        }

        cachedEventName = createBody.fullyQualifiedName;
        return cachedEventName;

    } catch (error) {
        console.error("[HubSpot] Error getting/creating event definition:", error.message);
        return null;
    }
};

const trackCommunityPost = async (contactId, content, groupName) => {
    if (!process.env.HUBSPOT_ACCESS_TOKEN) {
        console.log('[HubSpot] No access token provided. Skipping event tracking.');
        return;
    }

    try {
        const eventName = await getOrCreateEventDefinition();
        if (!eventName) {
            console.error("[HubSpot] Could not determine event name. Skipping.");
            return;
        }

        const eventData = {
            eventName: eventName,
            objectId: contactId,
            occurredAt: new Date().toISOString(),
            properties: {
                content: content ? content.substring(0, 255) : "",
                group_name: groupName
            }
        };

        await hubspotClient.apiRequest({
            method: 'POST',
            path: '/events/v3/send',
            body: eventData
        });

        console.log(`[HubSpot] Tracked community post event for contact ${contactId}`);

    } catch (error) {
        console.error('[HubSpot] Failed to track community post:', error.message);
    }
};

// Legacy function - kept for reference but not used for posts anymore
const createTimelineEvent = async (contactId, eventType, header, detail) => {
    // ... (implementation omitted or kept if needed)
    console.log(`[HubSpot] Legacy createTimelineEvent called for ${contactId}`);
};

module.exports = {
    createTimelineEvent,
    trackCommunityPost
};
