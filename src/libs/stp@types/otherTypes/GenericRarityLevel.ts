export enum GenericRarityLevel {
	Unknown = -1,

	// Negative rarity
	Defective = 100,
	Broken = 200,
	Damaged = 300,
	Degraded = 400,

	// Neutral rarity
	Generic = 500,

	// Positive rarity
	Common = 600,
	Uncommon = 700,
	Rare = 800,
	VeryRare = 900,
	Unique = 1000,
}

export const RarityLevelName = {
	Unknown: "Indefinido",
	Defective: "Defeituoso",
	Broken: "Quebrado",
	Damaged: "Danificado",
	Degraded: "Degradado",
	Generic: "Genérico",
	Common: "Comum",
	Uncommon: "Incomum",
	Rare: "Raro",
	VeryRare: "Muito Raro",
	Unique: "Único",
} satisfies Record<keyof typeof GenericRarityLevel, string>;
