import { STORE_KEY } from '@kubio/constants';
import {
	ColorIndicator,
	KubioPanelBody,
	SeparatorHorizontalLine,
} from '@kubio/controls';
import { useDeepMemo } from '@kubio/core';
import { useGlobalDataColors } from '@kubio/global-data';
import { getColorPalettesAreEqual } from '@kubio/utils';
import { Icon, Tooltip } from '@wordpress/components';
import { useDispatch } from '@wordpress/data';
import { memo, useCallback, useMemo } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { check, cog } from '@wordpress/icons';
import _ from 'lodash';
import { GenerateColorSchemeButton } from '../general-settings/color-scheme-area';
import { colorPalettes } from './config';
import { PresetList } from './preset-list';

const colorPaletteModified = colorPalettes.map( ( item, index ) => {
	return {
		...item,
		label: sprintf(
			// translators: %s: number of the preset, Set refers to the color scheme preset
			__( 'Set %s', 'kubio' ),
			index + 1
		),
	};
} );

const ColorSchemePresetsWithPanel = ( props ) => {
	const { clearSelectedBlock } = useDispatch( 'core/block-editor' );
	const { openSidebar } = useDispatch( STORE_KEY ) || {};
	const onClickAdvanced = () => {
		clearSelectedBlock().then( () => {
			openSidebar( 'document/general-settings/color-scheme' );
		} );
	};

	return (
		<KubioPanelBody
			title={
				<>
					<span>{ __( 'Color Scheme Presets', 'kubio' ) }</span>
					<Tooltip text={ __( 'Advanced Settings', 'kubio' ) }>
						<div className="kubio-style-preset-list__cog">
							<Icon icon={ cog } onClick={ onClickAdvanced } />
						</div>
					</Tooltip>
				</>
			}
			className="kubio-style-preset-panel"
			initialOpen={ true }
		>
			<ColorSchemePresets { ...props } />
		</KubioPanelBody>
	);
};

const ColorSchemePresets = memo( () => {
	const {
		onHandleClick,
		activePaletteValue,
		customPalette,
		currentPaletteIsCustom,
	} = useColorSchemeData();

	const { activePalette, restOfPalettes } = useDeepMemo( () => {
		const extraPalettes = [];

		const hasCustomPalette = ! _.isEmpty( customPalette );

		if ( hasCustomPalette ) {
			extraPalettes.push( {
				label: __( 'Previous', 'kubio' ),
				colors: customPalette,
			} );
		}
		const active = {
			label: __( 'Current', 'kubio' ),
			colors: activePaletteValue,
		};
		const remaining = extraPalettes.concat( colorPaletteModified );
		return {
			activePalette: active,
			restOfPalettes: remaining,
		};
	}, [ currentPaletteIsCustom, activePaletteValue, customPalette ] );

	return (
		<div className={ 'kubio-style-presets-color-scheme__container' }>
			<PresetList scrollIntoView={ false }>
				<ColorSchemeItem
					palette={ activePalette }
					index={ 0 }
					onHandleClick={ onHandleClick }
					activePaletteValue={ activePaletteValue }
				/>
			</PresetList>
			<GenerateColorSchemeButton />
			<SeparatorHorizontalLine />
			<PresetList scrollIntoView={ false }>
				{ restOfPalettes.map( ( palette, index ) => {
					return (
						<ColorSchemeItem
							key={ index }
							palette={ palette }
							index={ index }
							onHandleClick={ onHandleClick }
							activePaletteValue={ null }
						/>
					);
				} ) }
			</PresetList>
		</div>
	);
} );

const useColorSchemeData = () => {
	const { getPalette, setPalette, getCustomPalette } = useGlobalDataColors();

	const activePaletteValue = getPalette();
	const customPalette = getCustomPalette();

	const onHandleClick = useCallback(
		( palette ) => {
			setPalette( [ ...palette.colors ] );
		},
		[ setPalette ]
	);

	const currentPaletteIsCustom = useMemo( () => {
		const isNotPreset = ! colorPalettes.find( ( palette ) => {
			return getColorPalettesAreEqual(
				palette.colors,
				activePaletteValue
			);
		} );
		const isSavedCustomPalette = getColorPalettesAreEqual(
			customPalette,
			activePaletteValue
		);

		return isNotPreset && ! isSavedCustomPalette;
	}, [ activePaletteValue, customPalette ] );

	const mergedPalettes = useDeepMemo( () => {
		const extraPalettes = [];

		const hasCustomPalette = ! _.isEmpty( customPalette );

		if ( hasCustomPalette ) {
			extraPalettes.push( {
				label: __( 'Previous', 'kubio' ),
				colors: customPalette,
			} );
		}
		if ( currentPaletteIsCustom ) {
			const label = __( 'Current', 'kubio' );
			extraPalettes.unshift( {
				label,
				isCustom: true,
				colors: activePaletteValue,
			} );
		}
		return extraPalettes.concat( colorPaletteModified );
	}, [ currentPaletteIsCustom, activePaletteValue, customPalette ] );

	return {
		mergedPalettes,
		onHandleClick,
		activePaletteValue,
		customPalette,
		currentPaletteIsCustom,
	};
};

const ColorSchemeItem = ( {
	palette,
	index,
	onHandleClick,
	activePaletteValue,
} ) => {
	const isActive = getColorPalettesAreEqual(
		palette.colors,
		activePaletteValue
	);
	return (
		<PresetList.Item
			className="kubio-style-preset-list__colors"
			key={ index }
			isActive={ isActive }
			onClick={ () => onHandleClick( palette ) }
		>
			{ !! palette.label && (
				<div className="kubio-style-preset-list__item__title">
					{ palette.label }
				</div>
			) }
			<div className="kubio-style-preset-list__colors__item">
				{ palette.colors.map( ( { slug, color } ) => (
					<ColorIndicator
						key={ slug }
						value={ `rgb(${ color.join( ',' ) })` }
					/>
				) ) }
			</div>
			{ isActive && (
				<div className="kubio-style-preset-list__check">
					<Icon icon={ check } />
				</div>
			) }
		</PresetList.Item>
	);
};

export {
	ColorSchemeItem,
	ColorSchemePresets,
	ColorSchemePresetsWithPanel,
	PresetList,
	useColorSchemeData,
};
