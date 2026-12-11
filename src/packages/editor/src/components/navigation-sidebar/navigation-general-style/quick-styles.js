import { colorPalettes } from '@kubio/constants';
import { KubioAI } from '@kubio/icons';
import { getColorPalettesAreEqual } from '@kubio/utils';
import { Button } from '@wordpress/components';
import { useDispatch } from '@wordpress/data';
import { useMemo, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import _ from 'lodash';
import { STORE_KEY } from '../../../store/constants';
import { NestedSidebarGroup } from '../../nested-sidebar';
import { ColorSchemeItem } from '../../ai/components/black-wizard-onboarding/wizard/components/color-scheme/color-scheme-item';
import { useColorSchemeStep } from '../../ai/components/black-wizard-onboarding/wizard/components/color-scheme';
import { TypographyList } from '../../ai/components/black-wizard-onboarding/wizard/components/typography/typography-list';
import { useTypographyStep } from '../../ai/components/black-wizard-onboarding/wizard/components/typography';
import { useGenerateColorScheme } from '../navigation-site-settings/panel-sidebars/color-scheme';
import { typographyPresets as allTypographyPresets } from './style-presets/config';

// two rows of four, like the first step of the AI onboarding
const SHOWN_PRESETS = 8;

const sameFonts = ( preset, current ) =>
	_.get( preset, 'h1.family' ) === _.get( current, 'h1.family' ) &&
	_.get( preset, 'p.family' ) === _.get( current, 'p.family' );

// the list without the presets the ones before them already have
const uniqueBy = ( list, isSame ) =>
	list.filter(
		( item, index ) =>
			list.findIndex( ( other ) => isSame( other, item ) ) === index
	);

// a row label with a "View all" link to the Design screen with all of them ( the Color Scheme screen, the
// Typography Presets one )
const LabelWithViewAll = ( { label, screen } ) => {
	const { openNestedSidebar } = useDispatch( STORE_KEY );
	return (
		<div className="kubio-quick-styles__label">
			<span>{ label }</span>
			<Button
				variant="link"
				className="kubio-quick-styles__view-all"
				onClick={ () => openNestedSidebar( 'general-style', screen ) }
			>
				{ __( 'View all', 'kubio' ) }
			</Button>
		</div>
	);
};

/**
 * The list in the order it had when Quick styles opened ( the one in use first ): a click only moves the selection, the
 * tiles stay where they are ( user, 2026-10-15 ). One in use that is not in it ( a new scheme from AI, fonts chosen in
 * the Typography screen ) is added first.
 *
 * @param {Array}    list    The ordered list, the one in use first
 * @param {Object}   current The one in use
 * @param {Function} isSame  Compares two items
 * @return {Array} The list
 */
const useOrderOnOpen = ( list, current, isSame ) => {
	const [ initial ] = useState( list );
	return useMemo(
		() =>
			initial.some( ( item ) => isSame( item, current ) )
				? initial
				: [ current, ...initial ],
		[ initial, current, isSame ]
	);
};

const samePalette = ( a, b ) =>
	getColorPalettesAreEqual( a?.colors, b?.colors );

// the last color tile: a new color scheme from Kubio AI ( the Color Scheme "Generate color scheme" button )
const GenerateColorSchemeTile = ( { generate } ) => (
	<>
		{ generate.aiSetupModal }
		<Button
			className="kubio-quick-styles__ai"
			icon={ KubioAI }
			label={ __( 'Generate a color scheme with AI', 'kubio' ) }
			showTooltip
			isBusy={ generate.isGenerating }
			onClick={ generate.onClick }
		/>
	</>
);

/**
 * Design > Quick styles: the color schemes and the font pairs of the AI onboarding, a click applies one; always 8
 * of each ( more presets fill in ), the last color one generates a scheme with AI. The ones in use come first when it
 * opens, then the order stays while choosing.
 */
export const QuickStyles = () => {
	const { mergedPalettes, onHandleClick, activePaletteColors } =
		useColorSchemeStep();
	const { typographyList, onSelectPreset, bodyTypographyHolders } =
		useTypographyStep();
	const generate = useGenerateColorScheme();
	const withAITile = generate.isAICapabilityEnabled;

	// the colors in use first, then the theme colors of the opening, the onboarding palettes and the others, each
	// once; the order of the opening stays while choosing
	const activePalette = useMemo(
		() => ( { colors: activePaletteColors } ),
		[ activePaletteColors ]
	);
	const orderedPalettes = useOrderOnOpen(
		uniqueBy(
			[ activePalette, ...mergedPalettes, ...colorPalettes ],
			samePalette
		),
		activePalette,
		samePalette
	);
	const palettes = orderedPalettes.slice(
		0,
		withAITile ? SHOWN_PRESETS - 1 : SHOWN_PRESETS
	);

	// the fonts in use first, then the onboarding pairs and the other presets, each once; the order of the opening
	// stays while choosing
	const activeFonts = useMemo(
		() => _.pick( bodyTypographyHolders, [ 'h1', 'p' ] ),
		[ bodyTypographyHolders ]
	);
	const orderedFonts = useOrderOnOpen(
		uniqueBy(
			[ activeFonts, ...typographyList, ...allTypographyPresets ],
			sameFonts
		),
		activeFonts,
		sameFonts
	);
	const fonts = orderedFonts.slice( 0, SHOWN_PRESETS );

	return (
		// a group like Site design under it, not a panel that closes
		<NestedSidebarGroup title={ __( 'Quick styles', 'kubio' ) }>
			<div className="kubio-quick-styles">
				<LabelWithViewAll
					label={ __( 'Color Scheme', 'kubio' ) }
					screen="color-scheme"
				/>
				<div className="kubio-black-wizard-onboarding__color-scheme__list">
					{ palettes.map( ( palette, index ) => (
						<ColorSchemeItem
							key={ index }
							palette={ palette }
							onClick={ onHandleClick }
							activePaletteColors={ activePaletteColors }
						/>
					) ) }
					{ withAITile && (
						<GenerateColorSchemeTile generate={ generate } />
					) }
				</div>
				<LabelWithViewAll
					label={ __( 'Typography', 'kubio' ) }
					screen="typography-presets"
				/>
				<TypographyList
					typographyList={ fonts }
					onClick={ onSelectPreset }
					activeTypography={ bodyTypographyHolders }
				/>
			</div>
		</NestedSidebarGroup>
	);
};
