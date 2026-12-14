import { ReactNode, useContext } from "react";
import { CharacterIdContext } from "../../CharacterEditableSheetContextProviders";
import {
	CharacterEquipments,
	CharacterItemStackExpanded,
	Guid,
} from "@/libs/stp@types";
import React from "react";
import { authenticatedFetchAsync } from "@/utils/FetchClientTools";
import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import { StyledLinkWithButton } from "@/components/(Design)";
import { ItemsContext } from "../../CharacterEditableSheetContextProviders/contexts/Items";
import { AddItemButton } from "./subComponents/AddItemButton";
import { ItemAmountController } from "./subComponents/ItemAmountController";
import { EquipmentsContext } from "../../CharacterEditableSheetContextProviders/contexts/Equipments";
import { UIBasics } from "@/components/(UIBasics)";
import toast from "react-hot-toast";
import { CharToastMessage } from "..";
import { EditNotesButton } from "./subComponents/EditNotesButton";

async function handleItemRemoval(
	characterId: Guid,
	itemId: Guid,
	setCharacterItems: React.Dispatch<
		React.SetStateAction<CharacterItemStackExpanded[]>
	>,
	setCharacterEquipments: React.Dispatch<
		React.SetStateAction<CharacterEquipments>
	>,
) {
	const body = { itemId: itemId };
	const toastId = toast.loading(CharToastMessage.loading);
	const response = await authenticatedFetchAsync(
		getAlbinaApiFullAddress(`/chars/${characterId}/items`),
		{
			method: "DELETE",
			body: JSON.stringify(body),
			headers: {
				"Content-Type": "application/json",
			},
		},
	);
	if (!response.ok) {
		toast.error(CharToastMessage.error, { id: toastId });
		return;
	}
	toast.success(CharToastMessage.success, { id: toastId });
	setCharacterItems((state) => state.filter((item) => item.item.id != itemId));
	setCharacterEquipments((state) => ({
		...state,
		slots: Object.fromEntries(
			Object.entries(state.slots).map(([slot, ids]) => [
				slot,
				ids.filter((id) => id !== itemId),
			]),
		),
	}));
}
function calcTotalWeight(characterItems: CharacterItemStackExpanded[]) {
	return (
		characterItems.reduce(
			(acc, current) => acc + current.amount * current.item.properties.weight,
			0,
		) / 1000
	);
}

function formTable(
	characterId: Guid,
	characterItems: CharacterItemStackExpanded[],
	setCharacterItems: React.Dispatch<
		React.SetStateAction<CharacterItemStackExpanded[]>
	>,
	setCharacterEquipments: React.Dispatch<
		React.SetStateAction<CharacterEquipments>
	>,
): React.JSX.Element[][] {
	const titleRow = [
		<UIBasics.Text
			textColor="gray"
			children="Nome"
		/>,
		<UIBasics.Text
			textColor="gray"
			textAlign="center"
			display="block"
			children="Quant."
		/>,
		<UIBasics.Text
			textColor="gray"
			textAlign="center"
			display="block"
			children="- Kg"
		/>,
	];
	if (characterItems.length == 0) {
		return [
			titleRow,
			[
				<UIBasics.Text
					textColor="orange"
					children="-"
				/>,
				<UIBasics.Text
					textColor="orange"
					textAlign="center"
					display="block"
					children="-"
				/>,
				<UIBasics.Text
					textColor="orange"
					textAlign="center"
					display="block"
					children="-"
				/>,
			],
		];
	}
	return [
		[
			<UIBasics.Text
				textColor="gray"
				children="Nome"
			/>,
			<UIBasics.Text
				textColor="gray"
				textAlign="center"
				display="block"
				children="Quant."
			/>,
			<UIBasics.Text
				textColor="gray"
				textAlign="center"
				display="block"
				children={`${calcTotalWeight(characterItems)} Kg`}
			/>,
		],
		...characterItems.map((characterItem) => [
			<StyledLinkWithButton
				buttonIcon={{ name: "TrashIcon", color: "red" }}
				title={characterItem.item.name}
				icon={characterItem.item.iconUrl}
				href={`/items/${characterItem.item.slug}`}
				titleStyle={{ display: "block", height: "21px", overflow: "hidden" }}
				onClick={() =>
					handleItemRemoval(
						characterId,
						characterItem.item.id,
						setCharacterItems,
						setCharacterEquipments,
					)
				}>
				<EditNotesButton
					characterId={characterItem.characterId}
					itemId={characterItem.itemId}
					notes={characterItem.notes}
				/>
			</StyledLinkWithButton>,
			<ItemAmountController
				amount={characterItem.amount}
				itemId={characterItem.item.id}
				characterId={characterId}
			/>,
			<UIBasics.Text
				textAlign="center"
				display="block"
				textColor="gray"
				children={`${
					(characterItem.amount * characterItem.item.properties.weight) / 1000
				}`}
			/>,
		]),
	];
}

export function formCharacterItemStackSubTable(
	items: CharacterItemStackExpanded[],
): (ReactNode | undefined)[] {
	if (items.length == 0) return [undefined, undefined];
	return [
		undefined,
		...items.map((item) => {
			if (item.notes.length == 0) return undefined;
			return (
				<UIBasics.Toggle
					floatingReverseButton
					withoutPadding
					contentMargin="none"
					buttonStyle={{
						top: "-28px",
					}}
					memoryId={`${item.characterId}-items-${item.itemId}-notes`}
					key={item.id}>
					<p
						style={{
							border: "5px solid var(--cl-gray-800)",
							borderRight: 0,
							borderTop: 0,
							padding: "var(--sp-1) var(--sp-3)",
							display: "block",
							whiteSpace: "pre-wrap",
						}}>
						{item.notes}
					</p>
				</UIBasics.Toggle>
			);
		}),
	];
}

export function _CharacterItemStacksDisplay() {
	const { characterItems, setCharacterItems } = useContext(ItemsContext);
	const { setCharacterEquipments } = useContext(EquipmentsContext);
	const { characterId } = useContext(CharacterIdContext);

	return (
		<UIBasics.Box
			backgroundColor="darkGray"
			style={{ position: "relative", borderTopLeftRadius: "var(--rd-md)" }}
			withoutPadding
			withoutMargin
			withoutBorderRadius
			withoutBorder>
			<UIBasics.Header
				textAlign="center"
				textColor="yellow"
				children="Items"
				headerType="h2"
				withoutMargin
			/>
			<UIBasics.Box
				withoutBorder
				withoutMargin
				style={{
					position: "relative",
					maxHeight: "445px",
					overflowY: "scroll",
				}}>
				<UIBasics.Table
					fixedLineWidths={[30, 20]}
					fixedLinePositions={[2, 3]}
					style={{ margin: "0", width: "100%" }}
					withHeaderColumn={false}
					columnBackgroundColors={["gray"]}
					withHeaderRow
					tableData={{
						tableLanes: formTable(
							characterId,
							characterItems,
							setCharacterItems,
							setCharacterEquipments,
						),
						subLanes: formCharacterItemStackSubTable(characterItems),
					}}
				/>
			</UIBasics.Box>
			<AddItemButton
				characterItems={characterItems}
				setCharacterItems={setCharacterItems}
				characterId={characterId}
			/>
		</UIBasics.Box>
	);
}

export const CharacterItemStacksDisplay = React.memo(
	_CharacterItemStacksDisplay,
);
