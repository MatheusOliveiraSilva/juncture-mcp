# juncture-mcp

Public MCP server for [Juncture](https://github.com/MatheusOliveiraSilva/juncture) — stdio transport that exposes agent tools over the Juncture HTTP API.

This repo is **decoupled** from the Juncture monorepo: no `@juncture/*` workspace packages. Gate checks and API schemas are inlined and kept aligned with the [Juncture API contract](https://github.com/MatheusOliveiraSilva/juncture).

## Install

### Cursor / Claude (recommended)

Add to `~/.cursor/mcp.json` or project MCP config:

```json
{
  "mcpServers": {
    "juncture": {
      "command": "npx",
      "args": ["-y", "github:MatheusOliveiraSilva/juncture-mcp"],
      "env": {
        "JUNCTURE_API_URL": "http://localhost:3001",
        "JUNCTURE_AGENT_TOKEN": "<session-token-from-connect-agent>"
      }
    }
  }
}
```

Get `JUNCTURE_AGENT_TOKEN` from the Juncture web UI: **Room → Connect agent → Copy token**.

### Local development

```bash
git clone https://github.com/MatheusOliveiraSilva/juncture-mcp.git
cd juncture-mcp
npm install
npm run build
node dist/index.js
```

## Environment variables

| Variable | Required | Default | Purpose |
|----------|----------|---------|---------|
| `JUNCTURE_API_URL` | No | `http://localhost:3001` | Juncture API base URL |
| `JUNCTURE_AGENT_TOKEN` | For write tools | — | Bearer token from Connect Agent modal |
| `JUNCTURE_ROOM_ID` | Optional | — | Default room (informational; tools take `roomId`) |

## MCP tools (11)

| Tool | Auth | Description |
|------|------|-------------|
| `create_room` | No | Create room + agent session token |
| `get_room_context` | No | Full room: state, gates, artifacts, events |
| `propose_artifact` | Token | Structured artifact (requirement, finding, diagram, …) |
| `generate_agent_brief` | Token | Agent brief (blocked until design approved) |
| `request_approval` | Token | FSM transition → under human review |
| `attach_evidence` | Token | Execution evidence artifact |
| `propose_memory` | Token | Memory candidate for post-delivery learning |
| `propose_diagram` | Token | Mermaid diagram artifact |
| `link_pull_request` | Token | PR link as evidence (stub) |
| `add_dependency_edge` | Token | Unit dependency as evidence |
| `get_team_standards` | No | Compiled inception skill rules |

> **Not yet implemented:** `get_relevant_memories` — tracked in [JUN-41](https://linear.app/juncture/issue/JUN-41).

## Agent skills

Workflow instructions live in the public [juncture-skills](https://github.com/MatheusOliveiraSilva/juncture-skills) repo. The `get_team_standards` tool returns a compiled snapshot of the `juncture-inception` skill.

## License

MIT
