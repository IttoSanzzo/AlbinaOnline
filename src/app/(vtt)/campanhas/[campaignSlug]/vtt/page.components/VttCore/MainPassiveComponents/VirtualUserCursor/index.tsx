"use client";

import { useCurrentUser } from "@/libs/stp@hooks";
import { useVttInteractionContext } from "../../../Contexts/VttInteractionContextProvider";
import {
	clampZoom,
	DEFAULT_ZOOM,
	useVttViewportStore,
	VttCamera,
} from "../../../Contexts/VttViewportContextProvider";
import { ClientCursor } from "../CursorSyncronizer/ClientCursor";
import { useEffect, useRef, useState } from "react";
import { VttMouseState } from "../../../Types/Classes/VttMouseState";
import { createPortal } from "react-dom";
import { useVttContext } from "../../../Contexts/VttContextProvider";
import { Guid } from "@/libs/stp@types";

let lastMouseStateSentAt = 0;

export function VirtualUserCursor() {
	const vttId = useVttContext((state) => state.vttId);
	const activeSceneId = useVttContext((state) => state.activeSceneId);
	const interaction = useVttInteractionContext((state) => state.interaction);
	const screenToWorld = useVttViewportStore((state) => state.screenToWorld);
	const send = useVttContext((state) => state.send);
	const hoverInteractionType = useVttInteractionContext(
		(state) => state.hoverInteractionType,
	);
	const { user, loading } = useCurrentUser();

	const [mouseState, setMouseState] = useState<VttMouseState>({
		type: interaction.type,
		color1: "#00FF00",
		color2: "#000000",
		x: 0,
		y: 0,
	});

	const mousePosition = useRef({
		x: 0,
		y: 0,
	});
	const worldPosition = useRef({
		x: 0,
		y: 0,
	});

	function runSetMouseState() {
		setMouseState({
			type: interaction.type,
			color1: "#00FF00",
			color2: "#000000",
			x: Math.round(worldPosition.current.x),
			y: Math.round(worldPosition.current.y),
		});
	}
	function runSendMouseState() {
		send({
			id: Guid.NewGuid(),
			method: "Post",
			path: "/cursors",
			data: {
				type: hoverInteractionType ?? interaction.type ?? "Default",
				color1: "#00FF00",
				color2: "#000000",
				x: Math.round(worldPosition.current.x),
				y: Math.round(worldPosition.current.y),
			},
		});
	}

	function sendMouseState() {
		const now = performance.now();
		if (now - lastMouseStateSentAt < 75) return;
		lastMouseStateSentAt = now;
		runSendMouseState();
	}

	useEffect(() => {
		function handleMouseMove(event: MouseEvent) {
			mousePosition.current = {
				x: event.clientX,
				y: event.clientY,
			};
			worldPosition.current = screenToWorld(mousePosition.current);
			runSetMouseState();
			sendMouseState();
		}
		window.addEventListener("mousemove", handleMouseMove);
		return () => window.removeEventListener("mousemove", handleMouseMove);
	}, [vttId, send, screenToWorld, interaction, hoverInteractionType]);

	useEffect(() => {
		if (!vttId) return;
		setMouseState((current) => ({
			...current,
			x: worldPosition.current.x,
			y: worldPosition.current.y,
			type: interaction.type,
		}));
		sendMouseState();
	}, [vttId, interaction]);

	useEffect(() => {
		setTimeout(() => {
			const storageKey = `vttId=${vttId}|scene=${activeSceneId}|camera`;
			const stored = localStorage.getItem(storageKey);
			const parsed = stored ? (JSON.parse(stored) as Partial<VttCamera>) : {};
			const camera = {
				x: parsed.x ?? window.outerWidth / 2,
				y: parsed.y ?? window.outerHeight / 2,
				zoom: clampZoom(parsed.zoom ?? DEFAULT_ZOOM),
			};

			worldPosition.current = {
				x: camera.x,
				y: camera.y,
			};
			sendMouseState();
		}, 100);
	}, [send, vttId, activeSceneId]);

	if (loading || !user) return null;
	return createPortal(
		<ClientCursor
			mouseState={mouseState}
			screenPosition={mousePosition.current}
			userId={user.id}
			isActiveUser
		/>,
		document.body,
	);
}
