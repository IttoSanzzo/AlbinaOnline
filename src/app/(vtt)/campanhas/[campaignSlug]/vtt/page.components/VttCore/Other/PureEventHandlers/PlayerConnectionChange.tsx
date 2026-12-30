"use client";

import styles from "./PlayerConnectionChange.module.css";
import { useEffect, useRef } from "react";
import { Guid } from "@/libs/stp@types";
import toast from "react-hot-toast";
import { useVttMembersContext } from "../../../Contexts/VttMembersProvider";
import Image from "next/image";
import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import { useVttAudioController } from "../../../Contexts/AudioManager/VttAudioControllerContext";
import { audioPaths } from "../../../Contexts/AudioManager/audioPaths";

export function PlayerConnectionChange() {
	const { connectedUserIds, members } = useVttMembersContext();
	const { play } = useVttAudioController();
	const previousUserIds = useRef<Set<Guid> | null>(null);

	useEffect(() => {
		if (connectedUserIds.size == 0 && previousUserIds.current == null) return;
		if (previousUserIds.current === null) {
			previousUserIds.current = connectedUserIds;
			play({
				path: audioPaths.vtt.playerEvents.Connect,
				type: "players.self_greeting",
			});
			toast.success("Conectado", { position: "top-center" });
			return;
		}

		const previous = previousUserIds.current;
		const joinedUserId = [...connectedUserIds].find(
			(userId) => !previous.has(userId),
		);
		if (joinedUserId) {
			const member = members.find((member) => member.userId === joinedUserId);
			toast.success(`${member?.user.nickname ?? "Um jogador"} se conectou`, {
				id: joinedUserId,
				position: "top-center",
				icon: (
					<Image
						src={getAlbinaApiFullAddress(
							`/data/users/by-id/${joinedUserId}/icon`,
						)}
						alt=""
						width={30}
						height={30}
						className={styles.toastIconStyle}
					/>
				),
			});
			play({
				path: audioPaths.vtt.playerEvents.PlayerConnected,
				type: "players.greetings",
				sourceId: joinedUserId,
			});
		}

		const leftUserId = [...previous].find(
			(userId) => !connectedUserIds.has(userId),
		);
		if (leftUserId) {
			const member = members.find((member) => member.userId === leftUserId);
			toast.error(`${member?.user.nickname ?? "Um jogador"} se desconectou`, {
				id: leftUserId,
				position: "top-center",
				icon: (
					<Image
						src={getAlbinaApiFullAddress(
							`/data/users/by-id/${leftUserId}/icon`,
						)}
						alt=""
						width={30}
						height={30}
						className={styles.toastIconStyle}
					/>
				),
			});
			play({
				path: audioPaths.vtt.playerEvents.PlayerDisconnected,
				type: "players.greetings",
				sourceId: leftUserId,
			});
		}
		previousUserIds.current = connectedUserIds;
	}, [connectedUserIds, members, play]);

	return null;
}
