import { __ } from '@wordpress/i18n';

const BLOG_INNER_PAGES = [
	{
		title: __( 'About', 'kubio' ),
		purpose: 'about',
		description: '',
	},
	{
		title: __( 'Contact', 'kubio' ),
		purpose: 'contact',
		description: '',
	},
];

const BLOG_MENU_PAGE_TITLE = __( 'Articles', 'kubio' );

export { BLOG_INNER_PAGES, BLOG_MENU_PAGE_TITLE };
