import {
	ColorSchemeItem,
	useColorSchemeData,
	PresetList,
} from '../../../../../navigation-sidebar/navigation-general-style/style-presets/color-scheme-presets';
import { __, sprintf } from '@wordpress/i18n';
import { useMemo } from '@wordpress/element';
import { getColorPalettesAreEqual } from '@kubio/utils';
import { useWizardData } from '../index';
import { StepWrapper } from './step-wrapper';
import { useAIData } from '@kubio/ai';

const ColorSchemeStep = () => {
	const {
		activePaletteWithData,
		restOfPalettes,
		onHandleClick,
		activePaletteValue,
	} = useColorSchemeStep();

	return (
		<StepWrapper>
			<h2>{ __( 'Color Scheme', 'kubio' ) }</h2>
			<p>
				{ __(
					'Are you happy with the color scheme selected by Kubio AI?',
					'kubio'
				) }
			</p>
			<div className="kubio-editor-ai-post-generate-interface__wizard__preset-list__first-item">
				<PresetList scrollIntoView={ false }>
					<ColorSchemeItem
						palette={ activePaletteWithData }
						index={ 0 }
						onHandleClick={ onHandleClick }
						activePaletteValue={ activePaletteValue }
					/>
				</PresetList>
			</div>
			<p className="kubio-editor-ai-post-generate-interface__wizard__list__after-first">
				{ __(
					'Below are a few alternatives. You can also change this later.',
					'kubio'
				) }
			</p>
			<PresetList scrollIntoView={ false }>
				{ restOfPalettes.map( ( palette, index ) => {
					return (
						<ColorSchemeItem
							key={ index }
							palette={ palette }
							index={ index + 1 }
							onHandleClick={ onHandleClick }
							activePaletteValue={ activePaletteValue }
						/>
					);
				} ) }
			</PresetList>
		</StepWrapper>
	);
};

const useColorSchemeStep = () => {
	const { mergedPalettes, onHandleClick, activePaletteValue } =
		useColorSchemeData();
	const { wizardContextData, onWizardDataChange } = useWizardData();

	const [ aiData ] = useAIData();

	const mood = aiData?.siteContext?.siteMood || 'neutral';

	//It's intended that we don't have dependency. So the first element does not change when you select different presets
	const { activePaletteWithData, restOfPalettes } = useMemo( () => {
		let {
			activePaletteWithData: contextActivePalette = null,
			restOfPalettes: contextRestOfPalettes = [],
		} = wizardContextData;

		//if the data was already stored in the wizard context we reuse it. This is needed for cases where you go back and
		//forth with steps after you change the preset to keep the initial value
		if ( contextActivePalette ) {
			return {
				activePaletteWithData: contextActivePalette,
				restOfPalettes: contextRestOfPalettes,
			};
		}

		mergedPalettes.forEach( ( palette ) => {
			if (
				getColorPalettesAreEqual( palette.colors, activePaletteValue )
			) {
				contextActivePalette = {
					...palette,
					mood,
					label: __( 'Set 1', 'kubio' ),
				};
			} else {
				contextRestOfPalettes.push( palette );
			}
		} );

		//only keep the items with the same mood at the one picked by the AI
		contextRestOfPalettes = contextRestOfPalettes
			.filter( ( palette ) => palette.mood === mood )
			.map( ( palette, index ) => {
				return {
					...palette,
					label: sprintf(
						// translators: %s: number of the preset, Set refers to the color scheme preset
						__( 'Set %s', 'kubio' ),
						index + 2
					),
				};
			} );

		const result = {
			activePaletteWithData: contextActivePalette,
			restOfPalettes: contextRestOfPalettes,
		};
		onWizardDataChange( result );

		return result;
	}, [
		activePaletteValue,
		mergedPalettes,
		mood,
		onWizardDataChange,
		wizardContextData,
	] );

	return {
		activePaletteWithData,
		restOfPalettes,
		onHandleClick,
		activePaletteValue,
	};
};
export { ColorSchemeStep };
