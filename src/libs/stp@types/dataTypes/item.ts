import {
	EquipmentSlotType,
	GenericEffect,
	GenericExtraProperty,
	GenericInfo,
	Guid,
	MagicAttribute,
} from "../index";
import { GenericRarityLevel } from "../otherTypes/GenericRarityLevel";

export enum ItemType {
	Unknown,
	Armament,
	Focus,
	Shielding,
	Frame,
	Wearable,
	Accessory,
	Consumable,
	Tool,
	Miscellaneous,
	Special,
	Kit,
	Vehicle,
	Random,
}
export enum ItemSubType {
	Unknown,
	Grimoire,
	Staff,
	Scepter,
	Wand,
	Orb,
	ShortBlade,
	Sword,
	Axe,
	Bow,
	Crossbow,
	Polearm,
	ConcussiveWeapon,
	FireWeapon,
	TetheredWeapon,
	BluntWeapon,
	LightShield,
	MediumShield,
	HeavyShield,
	LightFrame,
	MediumFrame,
	HeavyFrame,
	Relic,
	Potion,
	Container,
	Material,
	ThrownWeapon,
	Charm,
	Catalyst,
	Codex,
	Ring,
	Amulet,
	Scroll,
	Food,
	Tool,
	Key,
	Toy,
	Terrestrial,
	Aquatic,
	Aerial,
	Random,
}

export type ItemStats = {
	damage: string;
	accuracy: string;
	defense: string;
	damageType: string;
	range: string;
};

export type ItemProperties = {
	compatibleSlots: [keyof typeof EquipmentSlotType];
	weight: number;
	magicAttributes: [keyof typeof MagicAttribute];
	stats?: ItemStats;
	extras: GenericExtraProperty[];
	rarity: keyof typeof GenericRarityLevel;
	price: number;
};

export type ItemData = {
	id: Guid;
	slug: string;
	name: string;
	type: keyof typeof ItemType;
	subType: keyof typeof ItemSubType;
	iconUrl: string;
	bannerUrl: string;
	info: GenericInfo;
	properties: ItemProperties;
	effects: GenericEffect[];
	createdAt: string;
	updatedAt: string;
	albinaVersion: string;
};

export const ItemTypeName: Record<keyof typeof ItemType, string> = {
	Armament: "Armamento",
	Focus: "Foco",
	Shielding: "Escudo",
	Frame: "Frame",
	Wearable: "Vestimenta",
	Accessory: "Acessório",
	Consumable: "Consumível",
	Special: "Especial",
	Miscellaneous: "Miscelâneo",
	Random: "Aleatório",
	Tool: "Ferramenta",
	Kit: "Kit",
	Vehicle: "Veículo",
	Unknown: "?",
};
export const ItemTypePluralName: Record<keyof typeof ItemType, string> = {
	Armament: "Armamentos",
	Focus: "Focos",
	Shielding: "Escudos",
	Frame: "Frames",
	Wearable: "Vestimentas",
	Accessory: "Acessórios",
	Consumable: "Consumíveis",
	Special: "Especiais",
	Miscellaneous: "Miscelâneos",
	Random: "Aleatórios",
	Tool: "Ferramentas",
	Kit: "Kits",
	Vehicle: "Veículos",
	Unknown: "?",
};
