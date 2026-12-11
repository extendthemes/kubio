import { __ } from '@wordpress/i18n';

export const TEMPLATE_PARTS_AREAS = {
	HEADER: 'header',
	FOOTER: 'footer',
	SIDEBAR: 'sidebar',
	CONTENT: 'content',
};

export const LABEL_BY_TEMPLATE_PART_AREA = {
	[ TEMPLATE_PARTS_AREAS.HEADER ]: __( 'Header', 'kubio' ),
	[ TEMPLATE_PARTS_AREAS.FOOTER ]: __( 'Footer', 'kubio' ),
	[ TEMPLATE_PARTS_AREAS.SIDEBAR ]: __( 'Sidebar', 'kubio' ),
	[ TEMPLATE_PARTS_AREAS.CONTENT ]: __( 'Content', 'kubio' ),
};

export const TEMPLATE_PARTS_AREAS_ORDER = [
	TEMPLATE_PARTS_AREAS.HEADER,
	TEMPLATE_PARTS_AREAS.CONTENT,
	TEMPLATE_PARTS_AREAS.SIDEBAR,
	TEMPLATE_PARTS_AREAS.FOOTER,
];

export const SUPPORTED_TEMPLATE_PARTS = [
	'kubio/header',
	'kubio/footer',
	// 'kubio/sidebar',
	'core/post-content',
	'core/template-part',
];
export const INSERTER_TYPES_BY_AREA = {
	[ TEMPLATE_PARTS_AREAS.HEADER ]: 'header',
	[ TEMPLATE_PARTS_AREAS.FOOTER ]: 'footer',
	[ TEMPLATE_PARTS_AREAS.SIDEBAR ]: 'sidebar',
	[ TEMPLATE_PARTS_AREAS.CONTENT ]: 'post-content',
};
