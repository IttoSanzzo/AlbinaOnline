import styles from "./styles.module.css";
import AlbinaLogo from "@/../public/Mock/AlbinaLogo.png";
import { newStyledElement } from "@setsu-tp/styled-components";
import React from "react";
import { StpMedia } from "../StpMedia";

const StyledLinklikeButtonContainer = newStyledElement.div(
	styles.styledLinklikeButtonContainer,
);

export interface StyledLinklikeButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	title: string;
	icon?: string;
	textMode?: boolean;
}

export function StyledLinklikeButton({
	title,
	icon,
	textMode = false,
	...rest
}: StyledLinklikeButtonProps) {
	const finalIcon = icon ? (icon[0] === "@" ? icon : `${icon}`) : AlbinaLogo;

	return (
		<StyledLinklikeButtonContainer
			className={textMode ? styles.styledLinklikeButtonInTextMode : undefined}>
			<button {...rest}>
				<StpMedia
					src={finalIcon}
					width={21}
					height={21}
					alt=""
				/>
				<span>{title}</span>
			</button>
		</StyledLinklikeButtonContainer>
	);
}
