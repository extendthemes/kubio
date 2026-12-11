import {
	GutentagSelectControl,
	InlineLabeledControl,
	InputControl,
	LinkControlWithData,
	SeparatorHorizontalLine,
	ToggleControl,
	ToggleGroupWithPath,
	KubioPanelBody,
	MediaThumbnail,
} from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { useSiteLogoImages } from '@kubio/global-data';
import { ProMoreOptions, withCurrentOption } from '@kubio/pro';
import { BaseControl, Tooltip } from '@wordpress/components';
import { useEntityProp } from '@wordpress/core-data';
import { useCallback } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { Icon, info } from '@wordpress/icons';

const simpleLayoutItems = [
	{ value: 'image', label: __( 'Logo image', 'kubio' ) },
	{ value: 'text', label: __( 'Site title', 'kubio' ) },
];

// the layouts with the image and the title
let imageAndTitleItems = [];

// the layouts, and the one the logo already has
const getLayoutTypeOptions = ( current ) => {
	const isSimple = simpleLayoutItems.some(
		( item ) => item.value === current
	);
	const items = withCurrentOption(
		imageAndTitleItems,
		isSimple ? undefined : current
	);
	return [
		{ label: __( 'Simple', 'kubio' ), items: simpleLayoutItems },
		...( items.length
			? [ { label: __( 'Image and title', 'kubio' ), items } ]
			: [] ),
	];
};

const toggleValues = {
	AUTODETECT: 'autodetect-mode',
	NORMAL: 'normal-mode',
	ALTERNATE: 'alternate-mode',
};
const toggleOptions = [
	{
		value: toggleValues.AUTODETECT,
		label: __( 'Default', 'kubio' ),
	},
	{
		value: toggleValues.NORMAL,
		label: __( 'Normal', 'kubio' ),
	},
	{
		value: toggleValues.ALTERNATE,
		label: __( 'Alternate', 'kubio' ),
	},
];

const linkToOptions = [
	{ value: 'homePage', label: __( 'Home page', 'kubio' ) },
	{ value: 'customURL', label: __( 'Custom URL', 'kubio' ) },
];

// the alternate logo is on while there is one ( site-wide data, the same in the inspector and the toolbar ); turning it
// on starts from the logo image
export const useAlternateLogo = () => {
	const { logoImage, rawAlternateLogoImage, setAlternateLogoImage } =
		useSiteLogoImages();

	const setEnabled = useCallback(
		( isEnabled ) => setAlternateLogoImage( isEnabled ? logoImage : null ),
		[ logoImage, setAlternateLogoImage ]
	);

	return [ !! rawAlternateLogoImage, setEnabled ];
};

const useLogoComputed = ( dataHelper ) => {
	return {
		layoutType: {
			value: dataHelper.getProp( 'layoutType' ),
			onChange: ( newValue ) =>
				dataHelper.setProp( 'layoutType', newValue ),
		},
		linkTo: {
			value: dataHelper.getAttribute( 'linkTo' ),
			onChange: ( newValue ) =>
				dataHelper.setAttribute( 'linkTo', newValue ),
		},
	};
};

const withLogoData = withComputedData( useLogoComputed );

export const LogoTypeControl = withLogoData( ( { computed } ) => (
	<>
		<GutentagSelectControl
			label={ __( 'Logo type', 'kubio' ) }
			options={ getLayoutTypeOptions( computed.layoutType.value ) }
			{ ...computed.layoutType }
			footer={
				<ProMoreOptions
					label={ __( 'More layouts in PRO', 'kubio' ) }
					urlArgs={ { source: 'logo', content: 'layouts' } }
				/>
			}
		/>
	</>
) );

export const LogoTitleControl = () => {
	const { title } = useSiteLogoImages();
	const [ , setTitle ] = useEntityProp( 'root', 'site', 'title' );

	return (
		<InputControl
			label={ __( 'Site title', 'kubio' ) }
			value={ title }
			onChange={ setTitle }
		/>
	);
};

// the small pickers of the background control ( a thumbnail, the media library on click ), for the toolbar's Layout
// popover
export const LogoImageThumbnail = () => {
	const { logoImage, setLogoImage } = useSiteLogoImages();

	return (
		<InlineLabeledControl
			className="kubio-popover-options-button kubio-background-compact-row"
			label={ __( 'Logo image', 'kubio' ) }
		>
			<MediaThumbnail
				type="image"
				url={ logoImage }
				className="kubio-logo-thumbnail"
				label={ __( 'Change image', 'kubio' ) }
				onSelect={ ( image ) => setLogoImage( image.id ) }
			/>
		</InlineLabeledControl>
	);
};

export const AlternateLogoImageThumbnail = () => {
	const { alternateLogoImage, setAlternateLogoImage } = useSiteLogoImages();

	return (
		<InlineLabeledControl
			className="kubio-popover-options-button kubio-background-compact-row"
			label={ __( 'Alternate logo image', 'kubio' ) }
		>
			<MediaThumbnail
				type="image"
				url={ alternateLogoImage }
				className="kubio-logo-thumbnail"
				label={ __( 'Change alternate', 'kubio' ) }
				onSelect={ ( image ) => setAlternateLogoImage( image.url ) }
			/>
		</InlineLabeledControl>
	);
};

export const AlternateLogoToggle = () => {
	const [ isEnabled, setEnabled ] = useAlternateLogo();

	// an alternate logo that is already set stays editable
	if ( ! isEnabled ) {
		return null;
	}

	const onChange = ( nextValue ) => {
		if ( ! nextValue ) {
			setEnabled( false );
		}
	};

	return (
		<InlineLabeledControl
			label={
				<span className="kubio-logo-alternate-label">
					{ __( 'Alternate logo', 'kubio' ) }
					{ /* the help in an (i) after the label, like the special pages list */ }
					<Tooltip
						text={ __(
							'Use a different image logo suitable to your chosen background color',
							'kubio'
						) }
						placement="top"
						className="kubio-logo-alternate-info-tooltip"
					>
						<span className="kubio-logo-alternate-info">
							<Icon icon={ info } size={ 18 } />
						</span>
					</Tooltip>
				</span>
			}
		>
			<ToggleControl value={ isEnabled } onChange={ onChange } />
		</InlineLabeledControl>
	);
};

export const LogoDisplayedImageControl = () => (
	<ToggleGroupWithPath
		label={ __( 'Current displayed image', 'kubio' ) }
		options={ toggleOptions }
		type={ WithDataPathTypes.ATTRIBUTE }
		path={ 'mode' }
	/>
);

export const LogoLinkControls = withLogoData( ( { computed } ) => (
	<>
		<GutentagSelectControl
			label={ __( 'Link to', 'kubio' ) }
			options={ linkToOptions }
			{ ...computed.linkTo }
		/>
		{ computed.linkTo.value === 'customURL' && (
			<BaseControl>
				<LinkControlWithData />
			</BaseControl>
		) }
	</>
) );

const Panel = ( { computed } ) => {
	const layoutType = computed.layoutType.value;
	const [ isAlternateEnabled ] = useAlternateLogo();

	return (
		<KubioPanelBody
			className={ 'logo-properties' }
			title={ __( 'Logo Properties', 'kubio' ) }
		>
			<LogoTypeControl />

			<SeparatorHorizontalLine />

			{ layoutType !== 'image' && <LogoTitleControl /> }

			{ layoutType !== 'text' && (
				<>
					{ /* the same controls as the toolbar's Layout popover ( user, 2026-11-20 ) */ }
					<LogoImageThumbnail />

					<SeparatorHorizontalLine />

					<AlternateLogoToggle />

					{ isAlternateEnabled && (
						<>
							<AlternateLogoImageThumbnail />
							<LogoDisplayedImageControl />
						</>
					) }
				</>
			) }

			<SeparatorHorizontalLine />

			<LogoLinkControls />
		</KubioPanelBody>
	);
};

const PanelWithData = withLogoData( Panel );

export default PanelWithData;
