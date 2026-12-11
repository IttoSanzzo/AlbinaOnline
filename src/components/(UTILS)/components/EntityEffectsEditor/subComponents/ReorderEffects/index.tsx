import { Dialog } from "@/libs/stp@radix";
import { newStyledElement } from "@setsu-tp/styled-components";
import { useState } from "react";
import styles from "./styles.module.css";
import { HookedForm } from "@/libs/stp@forms";
import { useForm } from "react-hook-form";
import z from "zod";
import { GenericEffect, Guid } from "@/libs/stp@types";
import { zodResolver } from "@hookform/resolvers/zod";
import { authenticatedFetchAsync } from "@/utils/FetchClientTools";
import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import toast from "react-hot-toast";
import {
	revalidatePathByClientSide,
	revalidateTagByClientSide,
} from "@/utils/ServerActions";
import { EntityEffectEditTarget } from "../..";

const ReorderEffectsButton = newStyledElement.button(
	styles.reorderEffectsButton,
);

function getEffectOrderList(effects: GenericEffect[]) {
	return effects
		.sort((effect) => effect.order)
		.map(
			(effect, index) =>
				`${index + 1}: ${effect.role && effect.role != "" ? effect.role : "No Role"} - ${effect.name}`,
		);
}

interface ReorderEffectsProps {
	effects: GenericEffect[];
	pathname: string;
	targetId: Guid;
	targetType: EntityEffectEditTarget;
}
export function ReorderEffects({
	effects,
	pathname,
	targetId,
	targetType,
}: ReorderEffectsProps) {
	const [openState, setOpenState] = useState<boolean>(false);
	const [error, setError] = useState<string>("");

	const schema = z.object({
		effects: z.array(z.string()),
	});
	type FormData = z.infer<typeof schema>;

	const form = useForm<FormData>({
		resolver: zodResolver(schema),
		defaultValues: {
			effects: getEffectOrderList(effects),
		},
		mode: "all",
	});

	function onSetOpenState(state: boolean) {
		form.reset({ effects: getEffectOrderList(effects) });
		setOpenState(state);
	}

	async function onSubmit(data: FormData) {
		const newOrder: number[] = data.effects.map((line) => {
			return Number(line.substring(0, line.indexOf(":"))) - 1;
		});
		if (!(new Set(newOrder).size === effects.length)) {
			setError("Order numbers must be unique");
			return;
		} else setError("");

		const body = {
			targetId: targetId,
			targetType: targetType,
			newOrder: newOrder,
		};
		const toastId = toast.loading("Reordening...");
		const response = await authenticatedFetchAsync(
			getAlbinaApiFullAddress("/effect-links/reorder"),
			{
				method: "PUT",
				body: JSON.stringify(body),
				headers: {
					"Content-Type": "application/json",
				},
			},
		);
		if (!response.ok) {
			toast.error("Reorder failed", { id: toastId });
			setError(
				`Reorder Failed: ${response.status} ${response.statusText} : ${await response.text()}`,
			);
			return;
		}
		toast.success("Reordened", { id: toastId });
		setError("");
		onSetOpenState(false);
		revalidatePathByClientSide(pathname);
		revalidateTagByClientSide("/effects");
	}

	return (
		<Dialog.Root
			open={openState}
			onOpenChange={onSetOpenState}>
			<Dialog.Trigger asChild>
				<ReorderEffectsButton>Reorder Effects</ReorderEffectsButton>
			</Dialog.Trigger>
			<Dialog.Overlay style={{ zIndex: 10 }}>
				<Dialog.Content>
					<Dialog.Title>Reorder Effects</Dialog.Title>
					<Dialog.Description />
					<HookedForm.Form
						form={form}
						onSubmit={onSubmit}>
						<HookedForm.TextArrayInput<FormData>
							fieldName={"effects"}
							contentEditable={false}
							disabled
							isFieldsDisabled
							isFieldsEditable
							isExpandable={false}
							isDiminishable={false}
						/>
						<HookedForm.SubmitButton label="Reorder" />
						<HookedForm.SimpleMessage
							color="red"
							message={error}
						/>
					</HookedForm.Form>
				</Dialog.Content>
			</Dialog.Overlay>
		</Dialog.Root>
	);
}
