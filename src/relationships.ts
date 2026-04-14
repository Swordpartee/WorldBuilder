export type RelationshipType = keyof typeof RELATIONSHIPS

export const RELATIONSHIPS = {
  ALLIES: {
    label: "Allies",
    color: "#22c55e", // Green
    weight: 0.8,
    negative: false,
    description: "Strong partnership",
  },
  FRIENDS: {
    label: "Friends",
    color: "#8b5cf6", // Purple
    weight: 1.0,
    negative: false,
    description: "Friendly relations",
  },
  BEST_FRIENDS: {
    label: "Best Friends",
    color: "#a78bfa", // Light Purple
    weight: 5.0,
    negative: false,
    description: "Close bond",
  },
  ROMANCE: {
    label: "Romance",
    color: "#ec4899", // Pink
    weight: 6.0,
    negative: false,
    description: "Love/partnership",
  },
  BOSS: {
    label: "Boss",
    color: "#6366f1", // Indigo
    weight: 1.4,
    negative: false,
    description: "Authority/control",
  },
  COWORKER: {
    label: "Coworker",
    color: "#3b82f6", // Blue
    weight: 1.2,
    negative: false,
    description: "Work together",
  },
  UNDERLING: {
    label: "Underlink",
    color: "#64748b", // Gray
    weight: 0.7,
    negative: false,
    description: "Shadowy connection",
  },
  // DISLIKE: {
  //   label: "Dislike",
  //   color: "#ef4444", // Red
  //   weight: 1.0,
  //   negative: true,
  //   description: "Active conflict",
  // },
  // RIVAL: {
  //   label: "Rival",
  //   color: "#f59e0b", // Amber
  //   weight: 1.2,
  //   negative: true,
  //   description: "Competitive relationship",
  // },
  FAMILY: {
    label: "Family",
    color: "#fbbf24", // Gold
    weight: 0.5,
    negative: false,
    description: "Blood relation",
  },
} as const

export function getRelationship(type: string) {
  return RELATIONSHIPS[type as RelationshipType] || RELATIONSHIPS.COWORKER
}
