import type { ThemeId } from "./library";

export interface ThemeDefinition {
  id: ThemeId;
  leafAngle: number;
  focusRotation: number;
  label: string;
  descriptor: string;
  shortLabel: string;
  description: string;
  verb: string;
  accent: string;
  ink: string;
  leafColor: string;
  texture: readonly string[];
}

export const themeOrder: readonly ThemeId[] = ["build", "question", "play", "keep"];

export const themeConfig: Record<ThemeId, ThemeDefinition> = {
  build: {
    id: "build",
    leafAngle: 0,
    // The committed leaf faces the right-hand content dock.
    focusRotation: 90,
    label: "BUILD",
    descriptor: "Product design",
    shortLabel: "Prototypes",
    description: "I followed a study from the first quote to the last round of edits to see what belonged on a workbench.",
    verb: "open the workbench",
    accent: "#D8EDE1",
    ink: "#34594A",
    leafColor: "#C9E4D6",
    texture: ["DRAFT", "CHECK", "HANDOFF", "REVIEW", "FILE"],
  },
  question: {
    id: "question",
    leafAngle: 90,
    focusRotation: 0,
    label: "QUESTION",
    descriptor: "Research",
    shortLabel: "Research notes",
    description: "Before reading the letter, look at the address. What if we put all those addresses on a map?",
    verb: "unfold the map",
    accent: "#DAEBF5",
    ink: "#365B72",
    leafColor: "#C7DFEB",
    texture: ["ADDRESS", "RIDGE", "MAP", "SECTION", "LETTER"],
  },
  play: {
    id: "play",
    leafAngle: 180,
    focusRotation: -90,
    label: "PLAY",
    descriptor: "Interactions",
    shortLabel: "Experiments",
    description: "Mist up a window, leave a recording for a passerby or knock on a door.",
    verb: "try it out",
    accent: "#F5DED8",
    ink: "#724D4C",
    leafColor: "#E9CBC6",
    texture: ["FOG", "ECHO", "KNOCK", "LIGHT", "PAUSE"],
  },
  keep: {
    id: "keep",
    leafAngle: 270,
    focusRotation: -180,
    label: "COLLECT",
    descriptor: "Film & objects",
    shortLabel: "Favourites",
    description: "Films I go back to and days I want to remember. The days are tucked inside a box of hand-drawn chocolates.",
    verb: "browse the collection",
    accent: "#F4E8C9",
    ink: "#6E6041",
    leafColor: "#EBE0BC",
    texture: ["FRAME", "CUT", "SCENE", "VOICE", "REPLAY"],
  },
};
