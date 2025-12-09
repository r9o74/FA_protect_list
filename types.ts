export enum Position {
  PITCHER = "投手",
  CATCHER = "捕手",
  INFIELDER = "内野手",
  OUTFIELDER = "外野手",
}

export interface Player {
  id: string;
  number: number;
  name: string;
  position: Position;
  handedness: string; // e.g. "右/右", "左/左"
  age?: number; // Optional for AI context
  note?: string; // e.g. "Main Ace", "Prospect"
}

export interface Team {
  id: string;
  name: string;
  players: Player[];
}