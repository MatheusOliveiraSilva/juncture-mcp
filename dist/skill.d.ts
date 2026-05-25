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
export declare const inceptionSkill: JunctureSkill;
export declare function compileToCursorRules(skill: JunctureSkill): string;
//# sourceMappingURL=skill.d.ts.map