import {
	ControlNotice,
	InlineRichText,
	SeparatorHorizontalLine,
	ToggleControl,
} from '@kubio/controls';
import { getBackendData } from '@kubio/utils';
import {
	Button,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__experimentalNumberControl as NumberControl,
	PanelBody,
	SelectControl,
} from '@wordpress/components';
import { store as coreStore } from '@wordpress/core-data';
import { useDispatch, useSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { addQueryArgs } from '@wordpress/url';
import { useWooCommerceTemplate } from './block-templates';

/**
 * General settings > Site > WooCommerce: the store settings. They are WooCommerce's own options, the
 * ones of its Customizer panel ( store notice, product catalog, product images, checkout ), edited as site settings:
 * the editor's Save button saves them ( lib/integrations/woocommerce-basic/store-settings.php ).
 */

const EMPTY = {};

// the store texts allow html ( wp_kses_post ): bold and italic ( links and colors later )
const TEXT_FORMATS = [ 'core/bold', 'core/italic' ];

// a store text: rich text, its help under it
const TextSetting = ( { settings, option, label, help } ) => (
	<>
		<InlineRichText
			label={ label }
			value={ settings.get( option ) }
			onChange={ ( value ) => settings.set( option, value ) }
			allowedFormats={ TEXT_FORMATS }
		/>
		{ help && <p className="components-base-control__help">{ help }</p> }
	</>
);

// the store settings data: their defaults by option name ( only the ones there are: some depend on the theme ) and
// the pages for the privacy policy and the terms
const useStoreSettingsData = () =>
	useSelect(
		( select ) =>
			select( 'core/block-editor' ).getSettings()?.kubioBasicWooCommerce
				?.storeSettings || EMPTY,
		[]
	);

/**
 * The site settings name of a store setting: kubio_wc_<name> ( registered by Kubio ) or the WooCommerce option name
 * ( the ones WooCommerce Blocks registers itself, e.g. the checkout fields ), whichever the site settings have.
 *
 * @param {Object} site   The site settings
 * @param {string} option The WooCommerce option name
 * @return {string} The name
 */
const getSettingName = ( site, option ) => {
	const kubioName = 'kubio_wc_' + option.replace( /^woocommerce_/, '' );
	return site && kubioName in site ? kubioName : option;
};

/**
 * Reads and edits the store settings ( the site entity, saved with the editor's Save button ).
 *
 * @return {Object} { has( option ), get( option ), set( option, value ) }
 */
const useStoreSettings = () => {
	const { defaults = EMPTY } = useStoreSettingsData();
	const site = useSelect(
		( select ) =>
			select( coreStore ).getEditedEntityRecord( 'root', 'site' ),
		[]
	);
	const { editEntityRecord } = useDispatch( coreStore );

	return useMemo(
		() => ( {
			has: ( option ) => option in defaults,
			get: ( option ) => {
				const value = site?.[ getSettingName( site, option ) ];
				return value === null || value === undefined || value === ''
					? defaults[ option ]
					: value;
			},
			set: ( option, value ) =>
				editEntityRecord( 'root', 'site', undefined, {
					[ getSettingName( site, option ) ]: value,
				} ),
		} ),
		[ defaults, site, editEntityRecord ]
	);
};

const DISPLAY_OPTIONS = [
	{ value: '', label: __( 'Show products', 'kubio' ) },
	{ value: 'subcategories', label: __( 'Show categories', 'kubio' ) },
	{ value: 'both', label: __( 'Show categories & products', 'kubio' ) },
];

const ORDERBY_OPTIONS = [
	{
		value: 'menu_order',
		label: __( 'Default sorting (custom ordering + name)', 'kubio' ),
	},
	{ value: 'popularity', label: __( 'Popularity (sales)', 'kubio' ) },
	{ value: 'rating', label: __( 'Average rating', 'kubio' ) },
	{ value: 'date', label: __( 'Most recent', 'kubio' ) },
	{ value: 'price', label: __( 'Price (low to high)', 'kubio' ) },
	{ value: 'price-desc', label: __( 'Price (high to low)', 'kubio' ) },
];

const CROPPING_OPTIONS = [
	{ value: '1:1', label: __( '1:1 ( square )', 'kubio' ) },
	{ value: 'custom', label: __( 'Custom', 'kubio' ) },
	{ value: 'uncropped', label: __( 'Uncropped', 'kubio' ) },
];

const FIELD_OPTIONS = [
	{ value: 'hidden', label: __( 'Hidden', 'kubio' ) },
	// translators: the field can be left empty, as opposed to required ( after a field label, and a checkout field option: Hidden / Optional / Required )
	{ value: 'optional', label: __( 'Optional', 'kubio' ) },
	{ value: 'required', label: __( 'Required', 'kubio' ) },
];

const CHECKOUT_FIELDS = [
	[ 'woocommerce_checkout_company_field', __( 'Company name', 'kubio' ) ],
	[ 'woocommerce_checkout_address_2_field', __( 'Address line 2', 'kubio' ) ],
	[ 'woocommerce_checkout_phone_field', __( 'Phone', 'kubio' ) ],
];

// a number setting ( columns, rows, image sizes ): a whole number, at least 1
const NumberSetting = ( { settings, option, label, help, suffix, onSet } ) =>
	settings.has( option ) ? (
		<NumberControl
			label={ label }
			help={ help }
			min={ 1 }
			step={ 1 }
			suffix={ suffix }
			value={ settings.get( option ) }
			onChange={ ( value ) => {
				const number = Math.max( 1, parseInt( value, 10 ) || 1 );
				settings.set( option, number );
				onSet?.( number );
			} }
		/>
	) : null;

const StoreNotice = ( { settings } ) => (
	<PanelBody title={ __( 'Store notice', 'kubio' ) } initialOpen={ false }>
		<ToggleControl
			label={ __( 'Show the store notice', 'kubio' ) }
			value={ settings.get( 'woocommerce_demo_store' ) === 'yes' }
			onChange={ ( checked ) =>
				settings.set( 'woocommerce_demo_store', checked ? 'yes' : 'no' )
			}
		/>
		<TextSetting
			settings={ settings }
			option="woocommerce_demo_store_notice"
			label={ __( 'Notice text', 'kubio' ) }
			help={ __(
				'Shown at the top of every page of the site, e.g. to say the store is in test mode.',
				'kubio'
			) }
		/>
	</PanelBody>
);

// the notice and its button, apart ( the package stylesheet is the store's frontend look )
const TEMPLATE_SWITCH_STYLE = {
	display: 'flex',
	flexDirection: 'column',
	gap: '12px',
};

// the texts of the layout switch, by template and layout
const TEMPLATE_SWITCH_TEXTS = {
	shop: {
		classic: __(
			"The shop uses WooCommerce's classic product list. Switch it to blocks to change its layout in the canvas.",
			'kubio'
		),
		blocks: __(
			'The shop is made of blocks: select them in the canvas to change them.',
			'kubio'
		),
	},
	product: {
		classic: __(
			"The product page uses WooCommerce's classic layout. Switch it to blocks to change its layout in the canvas.",
			'kubio'
		),
		blocks: __(
			'The product page is made of blocks: select them in the canvas to change them.',
			'kubio'
		),
	},
};

/**
 * The layout of the shop or of the product page: WooCommerce's classic content or blocks ( block-templates.js ). The
 * switch is a template edit, saved with the Save button.
 *
 * @param {Object}           props
 * @param {'shop'|'product'} props.type          The template
 * @param {Object}           props.options       The blocks options ( the shop: the columns )
 * @param {boolean}          props.withSeparator A line under it ( settings follow )
 */
const TemplateSwitch = ( { type, options, withSeparator = false } ) => {
	const { mode, toBlocks, toClassic } = useWooCommerceTemplate( type );
	if ( mode !== 'classic' && mode !== 'blocks' ) {
		return null;
	}
	return (
		<div style={ TEMPLATE_SWITCH_STYLE }>
			<ControlNotice
				showLabel={ false }
				content={ TEMPLATE_SWITCH_TEXTS[ type ][ mode ] }
			/>
			<Button
				variant="secondary"
				className="kubio-button-100 kubio-editor-settings__button"
				onClick={ () =>
					mode === 'classic' ? toBlocks( options ) : toClassic()
				}
			>
				{ mode === 'classic'
					? __( 'Switch to blocks', 'kubio' )
					: __( 'Back to the classic layout', 'kubio' ) }
			</Button>
			{ /* a line between the layout and the settings under it */ }
			{ withSeparator && <SeparatorHorizontalLine /> }
		</div>
	);
};

// with the block shop, the display settings ( categories ) are the classic list's only; Products per row also sets
// the columns of the shop's Product Collection
const ProductCatalog = ( { settings } ) => {
	const shop = useWooCommerceTemplate( 'shop' );
	const isClassic = shop.mode !== 'blocks';

	return (
		<PanelBody
			title={ __( 'Product catalog', 'kubio' ) }
			initialOpen={ false }
		>
			<TemplateSwitch
				withSeparator
				type="shop"
				options={ {
					columns:
						parseInt(
							settings.get( 'woocommerce_catalog_columns' )
						) || 4,
				} }
			/>
			{ isClassic && (
				<>
					<SelectControl
						label={ __( 'Shop page display', 'kubio' ) }
						options={ DISPLAY_OPTIONS }
						value={ settings.get(
							'woocommerce_shop_page_display'
						) }
						onChange={ ( value ) =>
							settings.set(
								'woocommerce_shop_page_display',
								value
							)
						}
					/>
					<SelectControl
						label={ __( 'Category display', 'kubio' ) }
						options={ DISPLAY_OPTIONS }
						value={ settings.get(
							'woocommerce_category_archive_display'
						) }
						onChange={ ( value ) =>
							settings.set(
								'woocommerce_category_archive_display',
								value
							)
						}
					/>
				</>
			) }
			<SelectControl
				label={ __( 'Default product sorting', 'kubio' ) }
				options={ ORDERBY_OPTIONS }
				value={ settings.get( 'woocommerce_default_catalog_orderby' ) }
				onChange={ ( value ) =>
					settings.set( 'woocommerce_default_catalog_orderby', value )
				}
			/>
			<NumberSetting
				settings={ settings }
				option="woocommerce_catalog_columns"
				label={ __( 'Products per row', 'kubio' ) }
				onSet={ isClassic ? undefined : shop.setColumns }
			/>
			<NumberSetting
				settings={ settings }
				option="woocommerce_catalog_rows"
				label={ __( 'Rows per page', 'kubio' ) }
			/>
		</PanelBody>
	);
};

const ProductPage = () => (
	<PanelBody title={ __( 'Product page', 'kubio' ) } initialOpen={ false }>
		<TemplateSwitch type="product" />
	</PanelBody>
);

const ProductImages = ( { settings } ) => {
	const cropping = settings.get( 'woocommerce_thumbnail_cropping' );
	return (
		<PanelBody
			title={ __( 'Product images', 'kubio' ) }
			initialOpen={ false }
		>
			<NumberSetting
				settings={ settings }
				option="woocommerce_single_image_width"
				label={ __( 'Main image width', 'kubio' ) }
				help={ __( 'The image on the product page.', 'kubio' ) }
				suffix="px"
			/>
			<NumberSetting
				settings={ settings }
				option="woocommerce_thumbnail_image_width"
				label={ __( 'Thumbnail width', 'kubio' ) }
				help={ __( 'The images in the product lists.', 'kubio' ) }
				suffix="px"
			/>
			<SelectControl
				label={ __( 'Thumbnail cropping', 'kubio' ) }
				options={ CROPPING_OPTIONS }
				value={ cropping }
				onChange={ ( value ) =>
					settings.set( 'woocommerce_thumbnail_cropping', value )
				}
			/>
			{ cropping === 'custom' && (
				<>
					<NumberSetting
						settings={ settings }
						option="woocommerce_thumbnail_cropping_custom_width"
						label={ __( 'Aspect ratio width', 'kubio' ) }
					/>
					<NumberSetting
						settings={ settings }
						option="woocommerce_thumbnail_cropping_custom_height"
						label={ __( 'Aspect ratio height', 'kubio' ) }
					/>
				</>
			) }
			<p className="components-base-control__help">
				{ __(
					'After saving, the new image sizes are generated in the background.',
					'kubio'
				) }
			</p>
		</PanelBody>
	);
};

const Checkout = ( { settings, pages } ) => {
	const pageOptions = useMemo(
		() => [
			{ value: 0, label: __( 'No page set', 'kubio' ) },
			...pages.map( ( page ) => ( {
				value: page.value,
				label: page.label || __( '(no title)', 'kubio' ),
			} ) ),
		],
		[ pages ]
	);

	return (
		<PanelBody title={ __( 'Checkout', 'kubio' ) } initialOpen={ false }>
			{ CHECKOUT_FIELDS.map( ( [ option, label ] ) => (
				<SelectControl
					key={ option }
					// translators: %s: a checkout field, e.g. "Phone"
					label={ sprintf( __( '%s field', 'kubio' ), label ) }
					options={ FIELD_OPTIONS }
					value={ settings.get( option ) }
					onChange={ ( value ) => settings.set( option, value ) }
				/>
			) ) }
			<ToggleControl
				label={ __(
					'Highlight required fields with an asterisk',
					'kubio'
				) }
				value={
					settings.get(
						'woocommerce_checkout_highlight_required_fields'
					) === 'yes'
				}
				onChange={ ( checked ) =>
					settings.set(
						'woocommerce_checkout_highlight_required_fields',
						checked ? 'yes' : 'no'
					)
				}
			/>
			{ settings.has( 'wp_page_for_privacy_policy' ) && (
				<SelectControl
					label={ __( 'Privacy policy page', 'kubio' ) }
					options={ pageOptions }
					value={ parseInt(
						settings.get( 'wp_page_for_privacy_policy' )
					) }
					onChange={ ( value ) =>
						settings.set(
							'wp_page_for_privacy_policy',
							parseInt( value )
						)
					}
				/>
			) }
			<SelectControl
				label={ __( 'Terms and conditions page', 'kubio' ) }
				options={ pageOptions }
				value={ parseInt(
					settings.get( 'woocommerce_terms_page_id' )
				) }
				onChange={ ( value ) =>
					settings.set(
						'woocommerce_terms_page_id',
						parseInt( value )
					)
				}
			/>
			<TextSetting
				settings={ settings }
				option="woocommerce_checkout_privacy_policy_text"
				label={ __( 'Privacy policy', 'kubio' ) }
				help={ __(
					'Shown under the order form. [privacy_policy] is the link to the privacy policy page.',
					'kubio'
				) }
			/>
			<TextSetting
				settings={ settings }
				option="woocommerce_checkout_terms_and_conditions_checkbox_text"
				label={ __( 'Terms and conditions', 'kubio' ) }
				help={ __(
					'The text of the terms checkbox. [terms] is the link to the terms page.',
					'kubio'
				) }
			/>
		</PanelBody>
	);
};

export const WooCommerceStoreSettings = () => {
	const { pages = [] } = useStoreSettingsData();
	const settings = useStoreSettings();
	const adminUrl = getBackendData( 'admin_url' );

	return (
		<>
			<StoreNotice settings={ settings } />
			<ProductCatalog settings={ settings } />
			<ProductPage />
			<ProductImages settings={ settings } />
			<Checkout settings={ settings } pages={ pages } />
			{ /* a card with a full width button, like the Open the theme customizer one ( Editor > General ) */ }
			<PanelBody>
				<Button
					variant="secondary"
					className="kubio-button-100 kubio-editor-settings__button"
					href={ addQueryArgs( `${ adminUrl }/admin.php`, {
						page: 'wc-settings',
					} ) }
					target="_blank"
				>
					{ __( 'All WooCommerce settings', 'kubio' ) }
				</Button>
			</PanelBody>
		</>
	);
};
