import { __ } from '@wordpress/i18n';

// the content lists of the Site panel: pages, posts, categories, the products and the other public post types
const contentItemsExtrasExcludes = [
	'kubio_section',
	'product',
	'icem-mail-tpl',
	'cs-promo-popups',
	'page',
	'post',
	'category',
];

let contentItems = null;

/**
 * The content lists, the first time they are needed: they read the editor settings ( window.kubioEditSiteSettings,
 * printed after the editor scripts, so not there yet when this module loads ).
 *
 * @return {Array} The content lists
 */
export const getContentItems = () => {
	if ( contentItems ) {
		return contentItems;
	}
	const postTypes = window?.kubioEditSiteSettings?.postTypes || [];

	contentItems = [
		{
			kind: 'postType',
			entity: 'page',
			title: __( 'Pages', 'kubio' ),
		},
		{
			kind: 'postType',
			entity: 'post',
			title: __( 'Posts', 'kubio' ),
		},
		{
			kind: 'taxonomy',
			entity: 'category',
			title: __( 'Categories', 'kubio' ),
		},
		// the WooCommerce products, after the categories ( when WooCommerce is active )
		...( postTypes.some( ( postType ) => postType?.entity === 'product' )
			? [
					{
						kind: 'postType',
						entity: 'product',
						title: __( 'Products', 'kubio' ),
					},
			  ]
			: [] ),
		...postTypes.filter(
			( postType ) =>
				! contentItemsExtrasExcludes.includes( postType?.entity ) &&
				! postType?.entity?.includes?.( 'kubio' )
		),
	];
	return contentItems;
};
