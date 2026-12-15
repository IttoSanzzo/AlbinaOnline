import styles from "./index.module.css";
import { Guid } from "@/libs/stp@types";
import { useVttContext } from "../../../Contexts/VttContextProvider";
import { useEffect, useState } from "react";
import { newStyledElement } from "@setsu-tp/styled-components";
import { VttMouseState } from "../../../Types/Classes/VttMouseState";
import { useCurrentUser } from "@/libs/stp@hooks";
import { ClientCursor } from "./ClientCursor";
import { useVttViewportStore } from "../../../Contexts/VttViewportContextProvider";

const ClientCursorsRenderer = newStyledElement.div(
	styles.clientCursorsRenderer,
);

export function CursorSyncronizer() {
	const vttId = useVttContext((state) => state.vttId);
	const subscribe = useVttContext((state) => state.subscribe);
	const worldToScreen = useVttViewportStore((state) => state.worldToScreen);
	const { loading, user } = useCurrentUser();
	const [cursorsState, setCursorsState] = useState<Map<Guid, VttMouseState>>(
		new Map<Guid, VttMouseState>(),
	);

	useEffect(() => {
		if (!vttId) return;
		return subscribe("MouseStates", (message) => {
			const states = message.data as Record<Guid, VttMouseState>;
			setCursorsState(
				new Map(Object.entries(states) as [Guid, VttMouseState][]),
			);
		});
	}, [vttId, subscribe]);

	if (!vttId || loading || !user) return null;
	return (
		<ClientCursorsRenderer>
			{Array.from(cursorsState.entries())
				.filter(([userId]) => userId !== user.id)
				.map(([userId, mouseState]) => {
					const screenPosition = worldToScreen({
						x: mouseState.x,
						y: mouseState.y,
					});
					return (
						<ClientCursor
							key={userId}
							userId={userId}
							mouseState={mouseState}
							screenPosition={{
								x: screenPosition.x,
								y: screenPosition.y,
							}}
						/>
					);
				})}
		</ClientCursorsRenderer>
	);
}
