import { __ } from '@wordpress/i18n';

const EDITOR_TABS = {
	imageSearch: {
		slug: 'AI-IMAGE-SEARCH',
		label: __( 'AI Image', 'kubio' ),
	},
	imageGenerate: {
		slug: 'AI-IMAGE-GENERATE',
		label: __( 'AI Image', 'kubio' ),
	},
};

const EDITOR_SECTIONS = {
	generate: 'GENERATE',
};

const getTabLabel = ( slug ) => {
	const found = Object.keys( EDITOR_TABS ).filter(
		( tab ) => EDITOR_TABS[ tab ].slug === slug
	);

	if ( found.length > 0 ) {
		return EDITOR_TABS[ found[ 0 ] ].label;
	}

	return __( 'AI Image Editor', 'kubio' );
};

export { EDITOR_TABS, EDITOR_SECTIONS, getTabLabel };
