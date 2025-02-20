import { __ } from '@wordpress/i18n';

const whatToImportValues = {
	content: 'content',
	wholePage: 'wholePage',
};

const whatToImportOptions = [
	{ value: whatToImportValues.content, label: __( 'Content', 'kubio' ) },
	{ value: whatToImportValues.wholePage, label: __( 'Full page', 'kubio' ) },
];

const whereToApplyChangesValues = {
	onlyThisPage: 'onlyThisPage',
	allPages: 'allPages',
};

const whereToApplyChangesOptions = [
	{
		value: whereToApplyChangesValues.onlyThisPage,
		label: __( 'Only this page', 'kubio' ),
	},
	{
		value: whereToApplyChangesValues.allPages,
		label: __( 'All pages', 'kubio' ),
	},
];
const blogPostTemplatesSlugs = [ 'singular', 'single' ];
const blogTemplatesSlugs = [ 'index', 'archive', 'home' ];

const supportedTemplatesSlugs =
	blogPostTemplatesSlugs.concat( blogTemplatesSlugs );

export {
	whatToImportOptions,
	whatToImportValues,
	whereToApplyChangesValues,
	whereToApplyChangesOptions,
	blogPostTemplatesSlugs,
	blogTemplatesSlugs,
	supportedTemplatesSlugs,
};
