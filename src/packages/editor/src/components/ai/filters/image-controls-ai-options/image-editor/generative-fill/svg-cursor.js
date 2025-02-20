const buildCursorSVG = ( opts = {} ) => {
	const { radius = 30 } = opts;
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${ radius }" height="${ radius }">
        <path d="M256 8C119 8 8 119 8 256s111 248 248 248 248-111 248-248S393 8 256 8z" fill-opacity="0.7" />
    </svg>`;

	// eslint-disable-next-line no-undef
	const base64Str = btoa( svg );
	const offset = Math.floor( radius / 2 ) + 1;

	return {
		cursor: `url("data:image/svg+xml;base64,${ base64Str }") ${ offset } ${ offset }, auto`,
		borderRadius: '100%',
	};
};

export { buildCursorSVG };
