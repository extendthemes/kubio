import {
	GutentagSelectControl,
	InputControl,
	LinkControlWithData,
	MediaPicker,
	SeparatorHorizontalLine,
	ToggleGroupWithPath,
	TooltipWrapper,
} from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { useSiteLogoImages } from '@kubio/global-data';
import { addProTagToItems } from '@kubio/pro';
import { BaseControl, PanelBody } from '@wordpress/components';
import { useEntityProp } from '@wordpress/core-data';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
// eslint-disable-next-line no-restricted-syntax
import { useEffect } from 'react';

const layoutTypeOptions = [
	{
		label: __( 'Simple', 'kubio' ),
		items: [
			{ value: 'image', label: __( 'Logo image', 'kubio' ) },
			{ value: 'text', label: __( 'Site title', 'kubio' ) },
		],
	},

	{
		label: __( 'Integral', 'kubio' ),
		items: addProTagToItems(
			[
				{
					value: 'imageAbove',
					label: __( 'Image above text', 'kubio' ),
				},
				{
					value: 'imageBelow',
					label: __( 'Image below text', 'kubio' ),
				},
				{
					value: 'imageLeft',
					label: __( 'Image with text on right', 'kubio' ),
				},
				{
					value: 'imageRight',
					label: __( 'Image with text on left', 'kubio' ),
				},
			],
			[]
		),
	},
];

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

const Panel = ( { computed } ) => {
	const { linkTo, linkToProps, layoutType } = computed;

	const [ , setTitle ] = useEntityProp( 'root', 'site', 'title' );

	const {
		title,
		logoImage,
		alternateLogoImage,
		setLogoImage,
		setAlternateLogoImage,
		rawAlternateLogoImage,
	} = useSiteLogoImages();

	const [ canShowAlternateImageControls, showAlternateImageControls ] =
		useState( !! rawAlternateLogoImage );

	// useEffect(() => {
	// 	if (!!rawAlternateLogoImage !== canShowAlternateImageControls) {
	// 		showAlternateImageControls(!!rawAlternateLogoImage);
	// 	}
	// }, [canShowAlternateImageControls, rawAlternateLogoImage]);

	const linkToOptions = [
		{ value: 'homePage', label: __( 'Home page', 'kubio' ) },
		{ value: 'customURL', label: __( 'Custom URL', 'kubio' ) },
	];

	let customURL;

	if ( linkTo === 'customURL' ) {
		customURL = (
			<BaseControl>
				<LinkControlWithData />
			</BaseControl>
		);
	}

	return (
		<>
			<PanelBody
				className={ 'logo-properties' }
				title={ __( 'Logo Properties', 'kubio' ) }
			>
				<GutentagSelectControl
					label={ __( 'Logo type', 'kubio' ) }
					options={ layoutTypeOptions }
					{ ...layoutType }
				/>

				<SeparatorHorizontalLine />

				{ layoutType.value !== 'image' && (
					<InputControl
						label={ __( 'Site title', 'kubio' ) }
						value={ title }
						onChange={ setTitle }
					/>
				) }

				{ layoutType.value !== 'text' && (
					<>
						<MediaPicker
							label={ __( 'Logo image', 'kubio' ) }
							value={ logoImage }
							type={ 'image' }
							showButton
							buttonLabel={ __( 'Change image', 'kubio' ) }
							onChange={ ( image ) => setLogoImage( image.id ) }
							hideAIImageButton={ true }
						/>

						<SeparatorHorizontalLine />

						<TooltipWrapper
							leftPosition={ '130px' }
							text={ __(
								'Use a different image logo suitable to your chosen background color',
								'kubio'
							) }
						>
							<MediaPicker
								isProOnly={ true }
								label={ __( 'Alternate logo image', 'kubio' ) }
								value={ alternateLogoImage }
								type={ 'image' }
								showButton
								buttonLabel={ __(
									'Change alternate image',
									'kubio'
								) }
								onChange={ ( image ) =>
									setAlternateLogoImage( image.url )
								}
								upgradeUrlArgs={ {
									source: 'logo',
									content: 'alternateLogo',
								} }
								toggable={ true }
								toggleValue={ canShowAlternateImageControls }
								updateToggleValue={ ( nextValue ) => {
									showAlternateImageControls( nextValue );
									if ( ! nextValue ) {
										setAlternateLogoImage( null );
									}
								} }
								hideAIImageButton={ true }
							/>
						</TooltipWrapper>

						{ canShowAlternateImageControls && (
							<ToggleGroupWithPath
								label={ __(
									'Current displayed image',
									'kubio'
								) }
								options={ toggleOptions }
								type={ WithDataPathTypes.ATTRIBUTE }
								path={ 'mode' }
							/>
						) }
					</>
				) }

				<SeparatorHorizontalLine />

				<GutentagSelectControl
					label={ __( 'Link to', 'kubio' ) }
					options={ linkToOptions }
					{ ...linkToProps }
				/>
				{ customURL }
			</PanelBody>
		</>
	);
};

const useComputed = ( dataHelper ) => {
	const linkTo = dataHelper.getAttribute( 'linkTo' );

	const onChangeLinkTo = ( event ) => {
		if ( event === 'homePage' ) {
			dataHelper.setAttribute( 'linkTo', event );
		} else {
			dataHelper.setAttribute( 'linkTo', event );
		}
	};

	const linkToProps = {
		value: dataHelper.getAttribute( 'linkTo' ),
		onChange: onChangeLinkTo,
	};

	const layoutType = {
		value: dataHelper.getProp( 'layoutType' ),
		onChange: ( newValue ) => {
			dataHelper.setProp( 'layoutType', newValue );
		},
	};

	return {
		layoutType,
		linkTo,
		linkToProps,
	};
};

const PanelWithData = withComputedData( useComputed )( Panel );

export default PanelWithData;
