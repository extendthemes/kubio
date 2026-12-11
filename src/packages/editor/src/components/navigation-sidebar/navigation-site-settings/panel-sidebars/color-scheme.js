import { generateColorScheme, useAIData } from '@kubio/ai';
import { colorPalettes, STORE_KEY } from '@kubio/constants';
import {
	ColorIndicator,
	ColorIndicatorPopover,
	ControlNotice,
	SeparatorHorizontalLine,
} from '@kubio/controls';
import { useDeepMemo, useKubioNotices } from '@kubio/core';
import {
	normalizeColorPalette,
	useGlobalDataColors,
	useSurfaceColorsSupport,
} from '@kubio/global-data';
import { KubioAI } from '@kubio/icons';
import { Log } from '@kubio/log';
import {
	BaseControl,
	Button,
	Flex,
	FlexBlock,
	FlexItem,
	PanelBody,
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { useCallback, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import classnames from 'classnames';
import _ from 'lodash';
import isEqual from 'react-fast-compare';
import tinycolor from 'tinycolor2';
import { useIsAISetupComplete } from '../../../ai/hooks/use-is-ai-setup-complete';

const setColorLight = ( color, lightenMin, lightMax = null ) => {
	color = tinycolor( color ).toHsl();

	const max = lightMax || lightenMin;
	const min = lightenMin;

	return tinycolor( {
		...color,
		// eslint-disable-next-line no-restricted-syntax
		l: Math.floor( Math.random() * ( max - min + 1 ) + min ),
	} ).toHexString();
};

export const ColorSchemePanel = () => {
	const { getPalette, setPalette, getCustomPalette } = useGlobalDataColors();
	const withBackgrounds = useSurfaceColorsSupport();

	const colors = getPalette();
	const customPalette = getCustomPalette();
	const [ localColors, setLocalColors ] = useState( colors );

	const updateColor = useCallback(
		( index, color ) => {
			const parsedColor = tinycolor( color );
			const rgbColor = [ parsedColor._r, parsedColor._g, parsedColor._b ];

			const newColors = [ ...localColors ];
			newColors[ index ] = {
				...newColors[ index ],
				color: rgbColor,
			};

			if (
				! isEqual(
					localColors[ index ].color,
					newColors[ index ].color
				)
			) {
				setLocalColors( newColors );
				setPalette( newColors );
			}
		},
		[ setLocalColors, setPalette, localColors ]
	);

	const updateColorPalette = useCallback(
		( newPalette ) => {
			setLocalColors( [ ...newPalette ] );
			setPalette( [ ...newPalette ] );
		},
		[ setLocalColors, setPalette ]
	);

	const handleClick = ( palette ) => {
		return () => {
			updateColorPalette( palette.colors );
		};
	};
	const { isKubioTheme } = useSelect( ( select ) => {
		const { getSettings } = select( STORE_KEY );

		return {
			isKubioTheme: getSettings()?.isKubioTheme || null,
		};
	} );
	const handleColorChange = ( index ) => {
		return ( value ) => {
			updateColor( index, value );
		};
	};

	const addColor = useCallback( () => {
		const nextColor = parseInt( localColors.length ) + 1;
		const newColor = {
			slug: 'kubio-color-' + nextColor,
			color: [ 255, 255, 255 ],
		};
		localColors.push( newColor );
		setPalette( localColors, false );
	}, [ setPalette, localColors ] );

	const deleteColor = useCallback(
		( index ) => {
			localColors.splice( index, 1 );
			setPalette( localColors );
		},
		[ setPalette, localColors ]
	);

	const disabled = false;

	const mergedPalettes = useDeepMemo( () => {
		const extraPalettes = [];
		if ( ! _.isEmpty( customPalette ) ) {
			extraPalettes.push( {
				label: __( 'Previous', 'kubio' ),
				colors: customPalette,
			} );
		}

		return extraPalettes.concat( colorPalettes );
	}, [ customPalette ] );

	return (
		<PanelBody
			title={ __( 'Color Palette', 'kubio' ) }
			className={ 'kubio-color-palette-panel' }
		>
			<BaseControl>
				<Flex
					justify="center"
					className="kubio-global-color-scheme-control"
				>
					<FlexBlock>
						<BaseControl>
							{ __( 'Current color scheme', 'kubio' ) }
						</BaseControl>
					</FlexBlock>
					<FlexItem>
						<Button
							variant="link"
							className={ 'add-colors-button' }
							onClick={ addColor }
						>
							{ __( 'Add colors', 'kubio' ) }
						</Button>
					</FlexItem>
				</Flex>
				<Flex gap={ 0 } className="kubio-current-colors-palette">
					{ localColors.map( ( { color, slug }, index ) => {
						const rgbColor = `rgb(${ color.join( ',' ) })`;
						return (
							<ColorIndicatorPopover
								key={ `${ slug }-${ index }` }
								color={ rgbColor }
								onChange={ handleColorChange( index ) }
								alpha={ false }
								showPalette={ false }
								returnRawValue={ true }
								disabled={ disabled }
								hasButton={ index > 5 ? true : false }
								buttonIcon={ false }
								buttonText={ __( 'Remove color', 'kubio' ) }
								onReset={ () => deleteColor( index ) }
							/>
						);
					} ) }
				</Flex>
			</BaseControl>

			{ /* only on a theme with add_theme_support( 'kubio_surface_colors' ) */ }
			{ withBackgrounds && <BackgroundsControl /> }

			<GenerateColorSchemeButton onChange={ setLocalColors } />

			{ ! isKubioTheme && (
				<ControlNotice
					className={ 'notice-general-settings no-padding' }
					content={ __(
						'These settings are applied to Kubio blocks and the blocks within.',
						'kubio'
					) }
				/>
			) }

			<SeparatorHorizontalLine />

			{ /* eslint-disable-next-line @wordpress/no-base-control-with-label-without-id */ }
			<BaseControl
				label={ __( 'More Palettes', 'kubio' ) }
				className={ 'more_palettes_base' }
			>
				{ mergedPalettes.map( ( palette, index ) => (
					// eslint-disable-next-line @wordpress/no-base-control-with-label-without-id
					<BaseControl
						label={ palette.label }
						key={ index }
						className={ classnames(
							'kubio-color-scheme-base-control'
						) }
					>
						<Button
							className={ 'kubio-color-scheme-selector' }
							onClick={ handleClick( palette ) }
							key={ palette.label }
						>
							<div className="kubio-color-scheme-selector__grid">
								{ palette.colors.map( ( { slug, color } ) => (
									<ColorIndicator
										key={ slug }
										value={ `rgb(${ color.join( ',' ) })` }
									/>
								) ) }
							</div>
						</Button>
					</BaseControl>
				) ) }
			</BaseControl>
		</PanelBody>
	);
};

/**
 * The background tokens (`--kubio-surface`, `--kubio-surface-subtle`): what cards, columns and bands sit on, and the
 * quiet alternate one. Unset, they follow the palette — the page's colour, and 5% of the text colour mixed into it;
 * set, they are the theme's own, and the reset puts them back on the palette.
 */
const BackgroundsControl = () => {
	const { getBackgrounds, setBackgrounds, getResolvedBackgrounds } =
		useGlobalDataColors();
	const own = getBackgrounds();
	const resolved = getResolvedBackgrounds();
	const rgb = ( color ) => `rgb(${ color.join( ',' ) })`;
	const setOne = ( key ) => ( value ) => {
		const parsed = tinycolor( value );
		if ( ! parsed.isValid() ) {
			setBackgrounds( { [ key ]: null } );
			return;
		}
		setBackgrounds( {
			[ key ]: [ parsed._r, parsed._g, parsed._b ].map( Math.round ),
		} );
	};
	const items = [
		{
			key: 'surface',
			label: __( 'Surface', 'kubio' ),
			help: __(
				'Cards, columns and bands. Unset: the page color.',
				'kubio'
			),
		},
		{
			key: 'surfaceSubtle',
			label: __( 'Subtle surface', 'kubio' ),
			help: __(
				'Quiet bands and wells. Unset: a touch of the text color in the surface.',
				'kubio'
			),
		},
	];

	return (
		// eslint-disable-next-line @wordpress/no-base-control-with-label-without-id
		<BaseControl
			label={ __( 'Backgrounds', 'kubio' ) }
			className={ 'kubio-global-backgrounds-control' }
		>
			{ items.map( ( { key, label, help } ) => (
				<div key={ key } title={ help }>
					<ColorIndicatorPopover
						label={ label }
						color={ rgb( resolved[ key ] ) }
						onChange={ setOne( key ) }
						alpha={ false }
						showPalette={ false }
						returnRawValue={ true }
						showReset={ !! own?.[ key ] }
						onReset={ () => setBackgrounds( { [ key ]: null } ) }
					/>
				</div>
			) ) }
		</BaseControl>
	);
};

/**
 * Generate the color scheme with Kubio AI ( the Color Scheme button, the AI tile of Design > the presets ): the
 * palette is applied and passed to onChange.
 *
 * @param {Object}   props
 * @param {Function} props.onChange Gets the generated palette
 * @return {Object} { isAICapabilityEnabled, aiSetupModal, isGenerating, onClick }
 */
export const useGenerateColorScheme = ( { onChange = _.noop } = {} ) => {
	const { setPalette } = useGlobalDataColors();

	const { isAICapabilityEnabled } = useSelect( ( select ) => {
		const { isAICapabilityEnabled: isAICap } = select( STORE_KEY );

		return {
			isAICapabilityEnabled: isAICap(),
		};
	} );

	const [ aiSetupModal, aiSetup, isAIConnected ] = useIsAISetupComplete();
	const [ aiData ] = useAIData();

	const [ isGenerating, setIsGenerating ] = useState( false );
	const { createSuccessNotice, createErrorNotice } = useKubioNotices();
	const onGenerateClick = useCallback( async () => {
		const { siteContext = {}, pageContext = {}, pageTitle = '' } = aiData;

		const { siteMood = 'neutral' } = siteContext;

		try {
			setIsGenerating( true );
			let nextSiteColors = await generateColorScheme( {
				pageContext,
				siteContext,
				pageTitle,
				mood: siteMood,
			} );

			nextSiteColors = normalizeColorPalette( [
				...nextSiteColors,
				setColorLight( nextSiteColors[ 1 ], 98, 100 ),
				setColorLight( nextSiteColors[ 0 ], 5, 10 ),
			] );

			setPalette( nextSiteColors );
			onChange( nextSiteColors );
			createSuccessNotice(
				__( 'A new color scheme was generated with AI.', 'kubio' )
			);
		} catch ( e ) {
			Log.error( 'Error determining site colors', e );
			createErrorNotice(
				__(
					'The color scheme could not be generated. Please try again.',
					'kubio'
				)
			);
		} finally {
			setIsGenerating( false );
		}
	}, [
		aiData,
		onChange,
		setPalette,
		createSuccessNotice,
		createErrorNotice,
	] );

	return {
		isAICapabilityEnabled,
		aiSetupModal,
		isGenerating,
		onClick: isAIConnected ? onGenerateClick : aiSetup,
	};
};

export const GenerateColorSchemeButton = ( { onChange = _.noop } ) => {
	const { isAICapabilityEnabled, aiSetupModal, isGenerating, onClick } =
		useGenerateColorScheme( { onChange } );

	return (
		<>
			{ isAICapabilityEnabled && (
				<>
					{ aiSetupModal }
					<BaseControl className="kubio-generate-color-scheme-button">
						<Button
							icon={ KubioAI }
							className={ classnames( 'kubio-ai-button' ) }
							isBusy={ isGenerating }
							onClick={ onClick }
						>
							{ isGenerating
								? __( 'Generating color scheme…', 'kubio' )
								: __( 'Generate color scheme', 'kubio' ) }
						</Button>
					</BaseControl>
				</>
			) }
		</>
	);
};
