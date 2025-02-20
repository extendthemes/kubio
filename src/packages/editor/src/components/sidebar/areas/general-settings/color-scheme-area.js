import { generateColorScheme, useAIData } from '@kubio/ai';
import { STORE_KEY } from '@kubio/constants';
import { AI_IN_PRO } from '@kubio/utils';
import {
	ColorIndicator,
	ColorIndicatorPopover,
	ControlNotice,
	SeparatorHorizontalLine,
} from '@kubio/controls';
import { useDeepMemo } from '@kubio/core';
import { normalizeColorPalette, useGlobalDataColors } from '@kubio/global-data';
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
import colorPalettes from '../../../../consts/color-palettes';
import { useIsAISetupComplete } from '../../../ai/hooks/use-is-ai-setup-complete';
import SubSidebarArea from '../../subsidebar-area';
import { ProItem } from '@kubio/pro';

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

const ColorSchemePanel = () => {
	const { getPalette, setPalette, getCustomPalette } = useGlobalDataColors();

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
				<Flex justify="center" className="">
					<FlexBlock>
						<BaseControl>
							{ __( 'Current color scheme', 'kubio' ) }
						</BaseControl>
					</FlexBlock>
					<FlexItem>
						<span className={ 'c-components-units-list' }>
							{ /* eslint-disable-next-line jsx-a11y/click-events-have-key-events */ }
							<span
								role="button"
								tabIndex={ 0 }
								key={ 'palette-add-color' }
								className={
									'c-components-units-list__item is-selected add-colors-button'
								}
								onClick={ addColor }
							>
								{ __( 'Add colors', 'kubio' ) }
							</span>
						</span>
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

const GenerateColorSchemeButton = ( { onChange = _.noop } ) => {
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
		} catch ( e ) {
			Log.error( 'Error determining site colors', e );
		} finally {
			setIsGenerating( false );
		}
	}, [ aiData, setPalette ] );

	return (
		<>
			{ isAICapabilityEnabled && (
				<>
					{ aiSetupModal }
					<BaseControl className="kubio-generate-color-scheme-button">
						<ProItem
							isProItem={ AI_IN_PRO }
							tag={ Button }
							icon={ KubioAI }
							className={ classnames( 'kubio-ai-button' ) }
							isBusy={ isGenerating }
							onClick={
								isAIConnected ? onGenerateClick : aiSetup
							}
							urlArgs={ {
								source: 'AI',
								content: 'generate-ai-color-scheme',
							} }
						>
							{ isGenerating
								? __( 'Generating color scheme…', 'kubio' )
								: __( 'Generate color scheme', 'kubio' ) }
						</ProItem>
					</BaseControl>
				</>
			) }
		</>
	);
};

const ColorSchemePanelWrapper = ( { areaIdentifier } ) => {
	const isOpen = useSelect(
		( select ) =>
			select( STORE_KEY ).isEditorSidebarOpened( areaIdentifier ),
		[]
	);

	return isOpen && <ColorSchemePanel />;
};
export { GenerateColorSchemeButton };
export default function ColorSchemeArea( { parentAreaIdentifier } ) {
	return (
		<SubSidebarArea
			title={ __( 'Color Scheme', 'kubio' ) }
			parentAreaIdentifier={ parentAreaIdentifier }
			areaIdentifier={ `${ parentAreaIdentifier }/color-scheme` }
		>
			<ColorSchemePanelWrapper
				areaIdentifier={ `${ parentAreaIdentifier }/color-scheme` }
			/>
		</SubSidebarArea>
	);
}
