import { __ } from '@wordpress/i18n';

const headingTypeOptions = [
	{ value: 'h1', label: 'H1' },
	{ value: 'h2', label: 'H2' },
	{ value: 'h3', label: 'H3' },
	{ value: 'h4', label: 'H4' },
	{ value: 'h5', label: 'H5' },
	{ value: 'h6', label: 'H6' },
];

const getTagName = ( dataHelper ) => {
	const tag = dataHelper.getAttribute( 'tag' );
	return `h${ tag }`;
};

const pagesFields = [
	{
		path: 'normalPage',
		label: __( 'Normal page format', 'kubio' ),
	},
	{
		path: 'normalResultsPage',
		label: __( 'Normal results page', 'kubio' ),
	},
	{
		path: 'errorPage',
		label: __( '404 Error Page', 'kubio' ),
	},
];

const blogFields = [
	{
		path: 'singlePost',
		label: __( 'Single post', 'kubio' ),
	},
	{
		path: 'categoryArchive',
		label: __( 'Category archive', 'kubio' ),
	},
	{
		path: 'authorArchive',
		label: __( 'Author archive', 'kubio' ),
	},
	{
		path: 'tagArchive',
		label: __( 'Tag archive', 'kubio' ),
	},
	{
		path: 'yearArchive',
		label: __( 'Year archive', 'kubio' ),
	},
	{
		path: 'monthArchive',
		label: __( 'Month archive', 'kubio' ),
	},
	{
		path: 'dayArchive',
		label: __( 'Day archive', 'kubio' ),
	},
];

export { headingTypeOptions, getTagName, pagesFields, blogFields };
