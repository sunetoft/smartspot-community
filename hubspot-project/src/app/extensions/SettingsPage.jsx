import React, { useState, useEffect } from "react";
import {
    Button,
    Text,
    Input,
    Flex,
    hubspot,
    Table,
    TableHead,
    TableRow,
    TableHeader,
    TableBody,
    TableCell,
    Modal,
    Tile,
    Divider,
} from "@hubspot/ui-extensions-react";

hubspot.extend(({ context, runServerlessFunction, actions }) => (
    <SettingsPage context={context} runServerless={runServerlessFunction} />
));

const SettingsPage = ({ runServerless }) => {
    const [groups, setGroups] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [newGroupName, setNewGroupName] = useState("");

    useEffect(() => {
        fetchGroups();
        fetchAnalytics();
    }, []);

    const fetchGroups = () => {
        runServerless({ name: "getGroups" }).then((resp) => {
            if (resp.status === 'SUCCESS') {
                setGroups(resp.response);
            }
        });
    };

    const fetchAnalytics = () => {
        runServerless({ name: "getAnalytics" }).then((resp) => {
            if (resp.status === 'SUCCESS') {
                setAnalytics(resp.response);
            }
        });
    };

    const createGroup = async () => {
        await runServerless({
            name: "createGroup",
            parameters: { name: newGroupName },
        });
        setShowModal(false);
        setNewGroupName("");
        fetchGroups();
        fetchAnalytics();
    };

    return (
        <Flex direction="column" gap="lg">
            <Text format={{ fontWeight: "bold", fontSize: "xx-large" }}>SmartSpot Community Dashboard</Text>

            {analytics && (
                <Flex gap="md" justify="between">
                    <Tile>
                        <Flex direction="column" align="center">
                            <Text format={{ fontWeight: "bold", fontSize: "large" }}>{analytics.totalUsers}</Text>
                            <Text>Total Members</Text>
                        </Flex>
                    </Tile>
                    <Tile>
                        <Flex direction="column" align="center">
                            <Text format={{ fontWeight: "bold", fontSize: "large" }}>{analytics.totalGroups}</Text>
                            <Text>Active Groups</Text>
                        </Flex>
                    </Tile>
                    <Tile>
                        <Flex direction="column" align="center">
                            <Text format={{ fontWeight: "bold", fontSize: "large" }}>{analytics.totalPosts}</Text>
                            <Text>Total Posts</Text>
                        </Flex>
                    </Tile>
                </Flex>
            )}

            <Divider />

            <Flex justify="between" align="center">
                <Text format={{ fontWeight: "bold", fontSize: "lg" }}>Manage Groups</Text>
                <Button onClick={() => setShowModal(true)} variant="primary">Create Group</Button>
            </Flex>

            <Table>
                <TableHead>
                    <TableRow>
                        <TableHeader>ID</TableHeader>
                        <TableHeader>Name</TableHeader>
                        <TableHeader>Members</TableHeader>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {groups.map((group) => (
                        <TableRow key={group.id}>
                            <TableCell>{group.id}</TableCell>
                            <TableCell>{group.name}</TableCell>
                            <TableCell>{group._count?.members || 0}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>

            {showModal && (
                <Modal
                    id="create-group-modal"
                    title="Create New Group"
                    onClose={() => setShowModal(false)}
                    width="md"
                >
                    <Flex direction="column" gap="md">
                        <Input
                            label="Group Name"
                            value={newGroupName}
                            onChange={setNewGroupName}
                        />
                        <Flex gap="sm" justify="end">
                            <Button onClick={() => setShowModal(false)}>Cancel</Button>
                            <Button onClick={createGroup} variant="primary">Create</Button>
                        </Flex>
                    </Flex>
                </Modal>
            )}
        </Flex>
    );
};
