#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { assertGateForTool } from "./gates.js";
import { artifactKindSchema, roomTemplateSchema } from "./schemas.js";
import { inceptionSkill, compileToCursorRules } from "./skill.js";
import { junctureApi, JunctureApiError } from "./api-client.js";
const server = new McpServer({
    name: "juncture",
    version: "0.1.0",
});
function textResult(data, isError = false) {
    return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        isError,
    };
}
function handleApiError(error) {
    if (error instanceof JunctureApiError) {
        return textResult({ error: error.message, details: error.body }, true);
    }
    return textResult({ error: String(error) }, true);
}
server.tool("get_room_context", "Fetch full room context including state, gates, artifacts, and event log", { roomId: z.string().uuid() }, async ({ roomId }) => {
    try {
        const context = await junctureApi.getRoomContext(roomId);
        return textResult(context);
    }
    catch (error) {
        return handleApiError(error);
    }
});
server.tool("create_room", "Create a typed Juncture Room with intent and agent session token", {
    title: z.string(),
    template: roomTemplateSchema,
    initialIntent: z.string(),
    agent: z.string().optional(),
}, async (input) => {
    try {
        const result = await junctureApi.createRoom(input);
        return textResult({
            roomId: result.room.id,
            roomUrl: `/rooms/${result.room.id}`,
            state: result.room.state,
            agentSessionToken: result.agentSession.token,
            agent: result.agentSession.agent,
            expiresAt: result.agentSession.expiresAt,
            skillPack: inceptionSkill.name,
        });
    }
    catch (error) {
        return handleApiError(error);
    }
});
server.tool("propose_artifact", "Propose a structured artifact (requirement, finding, option, agent_brief, etc.)", {
    roomId: z.string().uuid(),
    kind: artifactKindSchema,
    title: z.string(),
    body: z.record(z.unknown()),
    agentId: z.string().optional(),
}, async ({ roomId, kind, title, body, agentId }) => {
    try {
        const result = await junctureApi.proposeArtifact(roomId, {
            kind,
            title,
            body,
            provenance: { source: "agent", agentId: agentId ?? "mcp-agent" },
        });
        return textResult(result);
    }
    catch (error) {
        return handleApiError(error);
    }
});
server.tool("generate_agent_brief", "Generate agent brief — blocked until design is approved", {
    roomId: z.string().uuid(),
    unitId: z.string(),
    scope: z.string().optional(),
}, async ({ roomId, unitId, scope }) => {
    try {
        const context = await junctureApi.getRoomContext(roomId);
        const gate = assertGateForTool("generate_agent_brief", context.room.state, context.gateFlags);
        if (!gate.allowed) {
            return textResult({ blocked: true, reason: gate.reason }, true);
        }
        const result = await junctureApi.proposeArtifact(roomId, {
            kind: "agent_brief",
            title: `Agent brief: ${unitId}`,
            body: { scope: scope ?? unitId, unitId },
            provenance: { source: "agent", agentId: "mcp-server" },
        });
        return textResult(result);
    }
    catch (error) {
        return handleApiError(error);
    }
});
server.tool("request_approval", "Request human review for the current plan (FSM: request_review)", { roomId: z.string().uuid() }, async ({ roomId }) => {
    try {
        const result = await junctureApi.applyTransition(roomId, "request_review");
        return textResult(result);
    }
    catch (error) {
        return handleApiError(error);
    }
});
server.tool("attach_evidence", "Attach execution evidence as a structured artifact", {
    roomId: z.string().uuid(),
    title: z.string(),
    text: z.string(),
    uri: z.string().url().optional(),
}, async ({ roomId, title, text, uri }) => {
    try {
        const result = await junctureApi.proposeArtifact(roomId, {
            kind: "evidence",
            title,
            body: uri ? { text, uri } : { text },
            provenance: { source: "agent", agentId: "mcp-server" },
        });
        return textResult(result);
    }
    catch (error) {
        return handleApiError(error);
    }
});
server.tool("propose_memory", "Propose a team memory candidate for post-delivery learning", {
    roomId: z.string().uuid(),
    title: z.string(),
    text: z.string(),
}, async ({ roomId, title, text }) => {
    try {
        const result = await junctureApi.proposeArtifact(roomId, {
            kind: "memory_candidate",
            title,
            body: { text },
            provenance: { source: "agent", agentId: "mcp-server" },
        });
        return textResult(result);
    }
    catch (error) {
        return handleApiError(error);
    }
});
server.tool("propose_diagram", "Propose a Mermaid diagram artifact for design or architecture", {
    roomId: z.string().uuid(),
    title: z.string(),
    mermaid: z.string(),
}, async ({ roomId, title, mermaid }) => {
    try {
        const result = await junctureApi.proposeArtifact(roomId, {
            kind: "diagram",
            title,
            body: { mermaid },
            provenance: { source: "agent", agentId: "mcp-server" },
        });
        return textResult(result);
    }
    catch (error) {
        return handleApiError(error);
    }
});
server.tool("link_pull_request", "Link a pull request as evidence (stub — stored as evidence artifact with PR URI)", {
    roomId: z.string().uuid(),
    title: z.string(),
    prUrl: z.string().url(),
    summary: z.string().optional(),
}, async ({ roomId, title, prUrl, summary }) => {
    try {
        const result = await junctureApi.proposeArtifact(roomId, {
            kind: "evidence",
            title,
            body: { text: summary ?? `Linked PR: ${prUrl}`, uri: prUrl, kind: "pr_link" },
            provenance: { source: "agent", agentId: "mcp-server" },
        });
        return textResult({ result, prUrl, stub: true });
    }
    catch (error) {
        return handleApiError(error);
    }
});
server.tool("add_dependency_edge", "Record a dependency between two units as structured evidence (graph API pending)", {
    roomId: z.string().uuid(),
    fromUnit: z.string(),
    toUnit: z.string(),
    edgeType: z.string().default("depends_on"),
}, async ({ roomId, fromUnit, toUnit, edgeType }) => {
    try {
        const result = await junctureApi.proposeArtifact(roomId, {
            kind: "evidence",
            title: `Dependency: ${fromUnit} → ${toUnit}`,
            body: { text: `${fromUnit} ${edgeType} ${toUnit}`, fromUnit, toUnit, edgeType },
            provenance: { source: "agent", agentId: "mcp-server" },
        });
        return textResult(result);
    }
    catch (error) {
        return handleApiError(error);
    }
});
server.tool("get_team_standards", "Return team standards and compiled skill instructions", {}, async () => textResult({ skill: compileToCursorRules(inceptionSkill) }));
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
}
main().catch((error) => {
    console.error(error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map