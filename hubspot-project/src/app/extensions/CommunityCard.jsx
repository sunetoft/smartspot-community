import React, { useState, useEffect } from "react";
import {
    Button,
    Text,
    Flex,
    Select,
    Alert,
} from "@hubspot/ui-extensions-react";

export default function CommunityCard({ context }) {
    const [groups, setGroups] = useState([]);
    const [selectedGroup, setSelectedGroup] = useState(null);
    const [status, setStatus] = useState("idle");
    const [message, setMessage] = useState("");

    // Your backend API URL - in production, this would be your deployed backend
    const API_URL = "http://localhost:3000/api";

    useEffect(() => {
        // Fetch groups directly from your backend
        fetch(`${API_URL}/groups`)
            .then(res => res.json())
            .then(data => {
                setGroups(data);
                if (data.length > 0) setSelectedGroup(data[0].id);
            })
            .catch(err => console.error('Failed to fetch groups:', err));
    }, []);

    const handleInvite = async () => {
        setStatus("loading");
        try {
            // Get contact email from context
            const contactId = context.crm.objectId;

            // In a real scenario, you'd fetch the contact's email from HubSpot API
            // For now, we'll use a placeholder
            const response = await fetch(`${API_URL}/invitations`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: 'contact@example.com', // This should be fetched from HubSpot
                    groupId: selectedGroup,
                    hubspotContactId: contactId
                })
            });

            if (response.ok) {
                setStatus("success");
                setMessage("Invitation sent! Check backend console for the invite link.");
            } else {
                setStatus("error");
                setMessage("Failed to send invitation.");
            }
        } catch (e) {
            setStatus("error");
            setMessage("Error: " + e.message);
        }
    };

    return (
        <Flex direction="column" gap="md">
            <Text>Invite this contact to the SmartSpot Community.</Text>

            <Select
                label="Select Group"
                options={groups.map(g => ({ label: g.name, value: g.id }))}
                value={selectedGroup}
                onChange={setSelectedGroup}
            />

            <Button onClick={handleInvite} variant="primary" disabled={status === 'loading'}>
                {status === 'loading' ? "Sending..." : "Send Invitation"}
            </Button>

            {status === 'success' && <Alert title="Success" variant="success">{message}</Alert>}
            {status === 'error' && <Alert title="Error" variant="danger">{message}</Alert>}
        </Flex>
    );
}
