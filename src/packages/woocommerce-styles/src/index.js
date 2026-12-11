import { addAdditionalNestedSidebar } from '@kubio/editor';
import { ToolbarButton } from '@wordpress/components';
import { dispatch, select } from '@wordpress/data';
import { addAction, addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import { store as storeIcon } from '@wordpress/icons';
import { addQueryArgs } from '@wordpress/url';
import { styleBrushIcon } from '@kubio/icons';
import { WooCommerceStoreSettings } from './woocommerce-store-settings';
import { WooCommerceStyleSidebarArea } from './woocommerce-style-sidebar-area';

import styleTypes from './style-types.json';

addAction( 'kubio.editor.initialized', 'kubio/woocommerce-styles/init', () => {
	// the store settings, in General settings > Site ( after Menus )
	addAdditionalNestedSidebar( 'site-settings', {
		name: 'kubio-woocommerce-settings',
		title: __( 'WooCommerce', 'kubio' ),
		group: 'site',
		render: () => <WooCommerceStoreSettings />,
	} );

	// the WooCommerce look, in Design
	addAdditionalNestedSidebar( 'general-style', {
		name: 'kubio-woocommerce',
		title: __( 'WooCommerce', 'kubio' ),
		render: () => <WooCommerceStyleSidebarArea />,
	} );
} );

addFilter(
	'kubio.showRenderedPostContent',
	'kubio.showRenderedPostContent.WooCommercePage',
	( showRenderedContnt, postType, postId ) => {
		const ids =
			select( 'core/block-editor' ).getSettings()?.kubioBasicWooCommerce
				?.pagesIds;

		const wooCommercePagesIds = Object.values( ids || {} );
		if ( wooCommercePagesIds.indexOf( parseInt( postId ) ) !== -1 ) {
			return true;
		}

		return showRenderedContnt;
	}
);

const getWooCommercePagesIds = () =>
	Object.values(
		select( 'core/block-editor' ).getSettings()?.kubioBasicWooCommerce
			?.pagesIds || {}
	);

// the post content toolbar of the WooCommerce pages ( shop, cart, checkout, my account ): the store settings
// ( General settings > Site > WooCommerce ) and the style ( Design > WooCommerce )
addFilter(
	'kubio.postContent.toolbarControls',
	'kubio.postContent.toolbarControls.WooCommerce',
	( controls, { postType, postId } ) => {
		if (
			postType !== 'page' ||
			! getWooCommercePagesIds().includes( parseInt( postId ) )
		) {
			return controls;
		}
		return [
			...controls,
			<ToolbarButton
				key="woocommerce-store-settings"
				icon={ storeIcon }
				label={ __( 'Store settings', 'kubio' ) }
				onClick={ () =>
					dispatch( 'kubio/edit-site' ).openNestedSidebar(
						'site-settings',
						'kubio-woocommerce-settings'
					)
				}
			/>,
			<ToolbarButton
				key="woocommerce-style"
				icon={ styleBrushIcon }
				label={ __( 'Style', 'kubio' ) }
				onClick={ () =>
					dispatch( 'kubio/edit-site' ).openNestedSidebar(
						'general-style',
						'kubio-woocommerce'
					)
				}
			/>,
		];
	}
);

// the shop page has no blocks of its own, WooCommerce builds its products list: the editor shows it as the server
// renders it ( the post content block )
addFilter(
	'kubio.postContent.serverRenderedUrl',
	'kubio.postContent.serverRenderedUrl.WooCommerceShop',
	( url, postType, postId, { siteEdits } = {} ) => {
		// a product: its classic page is built on the server too ( the gallery, the price, add to cart ), its post
		// content is only the description; the url of the product the editor has open
		if ( postType === 'product' ) {
			const page = select( 'kubio/edit-site' ).getPage?.();
			return parseInt( page?.context?.postId ) === parseInt( postId ) &&
				page?.link
				? page.link
				: url;
		}

		const { pagesIds, pagesUrls, storeSettings } =
			select( 'core/block-editor' ).getSettings()
				?.kubioBasicWooCommerce || {};
		if (
			postType !== 'page' ||
			! ( pagesIds?.shopPage > 0 ) ||
			parseInt( postId ) !== pagesIds.shopPage ||
			! pagesUrls?.shopPage
		) {
			return url;
		}

		// the store settings not saved yet ( General settings > Site > WooCommerce ): the shop previews them
		// ( store-settings.php, kubio_woocommerce_preview_store_settings )
		const options = Object.keys( storeSettings?.defaults || {} );
		const preview = {};
		Object.entries( siteEdits || {} ).forEach( ( [ name, value ] ) => {
			if ( name.startsWith( 'kubio_wc_' ) || options.includes( name ) ) {
				preview[ name ] = value;
			}
		} );

		return Object.keys( preview ).length
			? addQueryArgs( pagesUrls.shopPage, {
					kubio_wc_preview: JSON.stringify( preview ),
			  } )
			: pagesUrls.shopPage;
	}
);

addFilter( 'kubio.style-types', 'kubio.style-types.WooCommerce', ( types ) => {
	return {
		...types,
		definitions: {
			...types.definitions,
			globalStyle: {
				...types.definitions.globalStyle,

				elementsEnum: {
					...types.definitions.globalStyle.elementsEnum,
					...styleTypes.elementsEnum,
				},

				elementsByName: {
					...types.definitions.globalStyle.elementsByName,
					...styleTypes.elementsByName,
				},
			},
		},
	};
} );
