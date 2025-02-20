import { __ } from '@wordpress/i18n';

const whatToImportValues = {
	CONTENT: 'content',
	FULL_PAGE: 'fullPage',
	FULL_STARTER_SITE: 'fullStarterSite',
};

const whatToImportOptions = [
	{
		label: __( 'Content', 'kubio' ),
		value: whatToImportValues.CONTENT,
		description: __(
			'The selected starter site content will be added after your existing sections',
			'kubio'
		),
		image: 'https://s3.us-west-2.amazonaws.com/static-assets.kubiobuilder.com/assets/predesigned-layouts/content.png',
	},
	{
		label: __( 'Full page', 'kubio' ),
		value: whatToImportValues.FULL_PAGE,
		description: __(
			'Your header, content and footer will be all replaced with the ones from the selected page',
			'kubio'
		),
		image: 'https://s3.us-west-2.amazonaws.com/static-assets.kubiobuilder.com/assets/predesigned-layouts/full+page.png',
	},
	{
		label: __( 'Full starter site', 'kubio' ),
		value: whatToImportValues.FULL_STARTER_SITE,
		description: __(
			'All content will be replaced with the selected full starter site',
			'kubio'
		),
		image: 'https://s3.us-west-2.amazonaws.com/static-assets.kubiobuilder.com/assets/predesigned-layouts/full+site.png',
	},
];

export { whatToImportOptions, whatToImportValues };
