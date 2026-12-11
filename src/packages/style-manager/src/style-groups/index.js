const StylesEnum = {
	BACKGROUND: 'background',
	BORDER: 'border',
	PADDING: 'padding',
	MARGIN: 'margin',
	APPEARANCE: 'appearance',
	RESPONSIVE: 'responsive',
	SPACING: 'spacing',
	BOX_SHADOW: 'boxShadow',
	TEXT_SHADOW: 'textShadow',
	SEPARATORS: 'separators',
	TYPOGRAPHY: 'typography',
	TYPOGRAPHY_FOR_HEADING: 'typography-for-heading',
	TYPOGRAPHY_FOR_CONTAINER: 'typographyContainer',
	TYPOGRAPHY_FOR_CONTAINER_ADVANCED: 'typographyContainerAdvanced',
	TRANSFORM: 'transform',
	TRANSITION: 'transition',
	MISC: 'misc',
	// The element's size, place and overflow (Advanced → Layout).
	LAYOUT: 'layout',
	// Backdrop filter (glass) and filter.
	EFFECTS: 'effects',
	// An element's own CSS (`kubio.css`).
	CUSTOM_CSS: 'customCss',
};

const StylesPresetsEnum = {
	BASIC: [ StylesEnum.BACKGROUND, StylesEnum.BORDER, StylesEnum.EFFECTS ],
	CONTAINER_BASIC: [
		StylesEnum.BACKGROUND,
		StylesEnum.SPACING,
		StylesEnum.BORDER,
		StylesEnum.EFFECTS,
		StylesEnum.TYPOGRAPHY_FOR_CONTAINER,
	],
	CONTAINERS: [
		StylesEnum.BACKGROUND,
		StylesEnum.SEPARATORS,
		StylesEnum.SPACING,
		StylesEnum.BORDER,
		StylesEnum.TYPOGRAPHY_FOR_CONTAINER,
		StylesEnum.TRANSFORM,
		StylesEnum.EFFECTS,
	],
	ALL: [
		StylesEnum.BACKGROUND,
		StylesEnum.SPACING,
		StylesEnum.BORDER,
		StylesEnum.TEXT_SHADOW,
		StylesEnum.SEPARATORS,
		StylesEnum.TYPOGRAPHY,
		StylesEnum.EFFECTS,
	],
};

export { StylesEnum, StylesPresetsEnum };
