/** Compiled inception skill — canonical markdown lives in juncture-skills repo. */

export interface JunctureSkill {
  name: string;
  goal: string;
  allowedTools: string[];
  forbiddenActions: string[];
  gates: string[];
  outputs: string[];
  steps: string[];
}

export const inceptionSkill: JunctureSkill = {
  name: "juncture-inception",
  goal: "Transform a vague intent into a reviewable plan inside a Juncture Room",
  allowedTools: [
    "get_room_context",
    "propose_artifact",
    "propose_diagram",
    "add_dependency_edge",
    "request_approval",
    "get_relevant_memories",
    "get_team_standards",
  ],
  forbiddenActions: ["start_implementation", "sync_jira", "approve"],
  gates: ["discovery_reviewed", "problem_approved", "direction_selected"],
  outputs: ["requirements", "nfrs", "risks", "units", "architecture_options"],
  steps: [
    "Join the room using the session token",
    "Call get_room_context and get_relevant_memories",
    "Frame the problem with assumptions and open questions",
    "Cite sources for every inferred requirement or risk",
    "Request approval before generating the final plan",
    "Do not start implementation",
  ],
};

export function compileToCursorRules(skill: JunctureSkill): string {
  return `# ${skill.name}\n\n${skill.goal}\n\n## Steps\n${skill.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\n## Allowed MCP tools\n${skill.allowedTools.map((t) => `- ${t}`).join("\n")}\n\n## Forbidden\n${skill.forbiddenActions.map((a) => `- ${a}`).join("\n")}\n`;
}
