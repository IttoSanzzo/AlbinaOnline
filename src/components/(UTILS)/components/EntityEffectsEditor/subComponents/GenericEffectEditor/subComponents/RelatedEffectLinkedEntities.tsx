import styles from "./RelatedEffectLinkedEntities.module.css";
import { StyledLink } from "@/components/(Design)";
import { StpIcon } from "@/libs/stp@icons";
import { DropdownMenu } from "@/libs/stp@radix";
import { Guid } from "@/libs/stp@types";
import { GenericEffectLink } from "@/libs/stp@types/core";
import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import { newStyledElement } from "@setsu-tp/styled-components";
import Link from "next/link";
import { useEffect, useState } from "react";

const ModalTrigger = newStyledElement.button(styles.modalTrigger);

interface RelatedEffectLinkedEntitiesProps {
	effectId: Guid;
	currentLinkId?: Guid;
}
export function RelatedEffectLinkedEntities({
	effectId,
	currentLinkId,
}: RelatedEffectLinkedEntitiesProps) {
	const [effectLinks, setEffectLinks] = useState<GenericEffectLink[]>([]);

	useEffect(() => {
		async function updateEffectLinks() {
			try {
				const response = await fetch(
					getAlbinaApiFullAddress(`/effects/${effectId}/effect-links`),
				);
				if (!response.ok) return;
				const data: GenericEffectLink[] = await response.json();
				const refinedData = data.sort((a, b) => {
					return a.targetType.localeCompare(b.targetType);
				});
				setEffectLinks((current) => {
					const hasChanged =
						current.length !== refinedData.length ||
						current.some((entry, index) => entry.id !== refinedData[index].id);
					return hasChanged ? refinedData : current;
				});
			} catch (ex) {
				void ex;
			}
		}
		updateEffectLinks();
		const interval = setInterval(updateEffectLinks, 10 * 1000);
		return () => clearInterval(interval);
	}, [effectId, currentLinkId]);

	const otherEffectLinks = effectLinks.filter(
		(entry) => entry.id !== currentLinkId,
	);

	return (
		<DropdownMenu.Root>
			<DropdownMenu.Trigger asChild>
				<ModalTrigger
					disabled={otherEffectLinks.length == 0}
					className={effectLinks.length == 0 ? styles.deleted : undefined}>
					{effectLinks.length == 0
						? "DELETADO"
						: otherEffectLinks.length == 0
							? "No Other Links"
							: `Linked to ${otherEffectLinks.length} Others`}
				</ModalTrigger>
			</DropdownMenu.Trigger>
			<DropdownMenu.Portal>
				<DropdownMenu.Content>
					{otherEffectLinks.length > 1 && <DropdownMenu.Separator />}
					{otherEffectLinks.map((entry) => (
						<RelatedEntityItem
							key={entry.id}
							effectLink={entry}
						/>
					))}
				</DropdownMenu.Content>
			</DropdownMenu.Portal>
		</DropdownMenu.Root>
	);
}

const TypeP = newStyledElement.p(styles.type);

interface RelatedEntityItemProps {
	effectLink: GenericEffectLink;
}
function RelatedEntityItem({ effectLink }: RelatedEntityItemProps) {
	const [target, setTarget] = useState<{
		title: string;
		link: string;
		iconUrl: string;
	} | null>(null);

	useEffect(() => {
		(async () => {
			try {
				const response = await fetch(
					getAlbinaApiFullAddress(
						(() => {
							switch (effectLink.targetType) {
								case "Item":
									return `/items/by-id/${effectLink.targetId}`;
								case "Spell":
									return `/spells/by-id/${effectLink.targetId}`;
								case "Skill":
									return `/skills/by-id/${effectLink.targetId}`;
								case "Trait":
									return `/traits/by-id/${effectLink.targetId}`;
								default:
									throw new Error();
							}
						})(),
					),
				);
				if (!response.ok) return;
				const data = await response.json();
				setTarget({
					title: data.name as string,
					iconUrl: data.iconUrl,
					link: (() => {
						switch (effectLink.targetType) {
							case "Item":
								return `/items/${data.slug}`;
							case "Spell":
								return `/spells/${data.slug}`;
							case "Skill":
								return `/skills/${data.slug}`;
							case "Trait":
								return `/tracos/${data.slug}`;
							default:
								throw new Error();
						}
					})(),
				});
			} catch (ex) {
				void ex;
			}
		})();
	}, [effectLink]);

	if (target == null)
		return (
			<DropdownMenu.Item iconProps={{ name: "ArrowFatLinesRight" }}>
				{`${effectLink.targetType}: ???`}
			</DropdownMenu.Item>
		);
	return (
		<DropdownMenu.Item
			iconProps={{ name: "ArrowFatLinesRight", color: "gray" }}
			className={styles.item}>
			<TypeP>{`${effectLink.targetType}`}</TypeP>
			<Link
				className={styles.editLink}
				href={`${target.link}/edit`}
				prefetch={false}>
				<StpIcon
					name={"Pencil"}
					color={"purple"}
				/>
			</Link>
			<StyledLink
				title={target.title}
				href={target.link}
				style={{
					overflow: "hidden",
				}}
				prefetch={false}
				icon={target.iconUrl}
				usePreview={false}
			/>
		</DropdownMenu.Item>
	);
}
