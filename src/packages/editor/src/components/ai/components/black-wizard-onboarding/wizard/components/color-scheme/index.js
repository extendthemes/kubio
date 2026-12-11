import { useColorSchemeData } from '../../../../../../navigation-sidebar/navigation-general-style/style-presets/color-scheme-presets';
import { __ } from '@wordpress/i18n';
import { useMemo } from '@wordpress/element';
import { WizardControl } from '../wizard-control';
import { colorPalette } from './config';
import { ColorSchemeList } from './color-scheme-list';
const ColorScheme = () => {
	const { mergedPalettes, onHandleClick, activePaletteColors } =
		useColorSchemeStep();

	return (
		<WizardControl>
			<WizardControl.Label>
				{ __( 'Color Scheme', 'kubio' ) }
			</WizardControl.Label>
			<ColorSchemeList
				paletteList={ mergedPalettes }
				onClick={ onHandleClick }
				activePaletteColors={ activePaletteColors }
			/>
		</WizardControl>
	);
};

const useColorSchemeStep = () => {
	const { onHandleClick, activePaletteValue: activePaletteColors } =
		useColorSchemeData();

	const initialActivePaletteColors = useMemo( () => {
		return activePaletteColors;
	}, [] );

	//It's intended that we don't have dependency. So the first element does not change when you select different presets
	const { mergedPalettes } = useMemo( () => {
		const palettes = [
			{
				label: __( 'Theme colors', 'kubio' ),
				isCustom: true,
				colors: initialActivePaletteColors,
			},
		].concat( colorPalette );
		return { mergedPalettes: palettes };
	}, [ initialActivePaletteColors ] );

	return {
		mergedPalettes,
		onHandleClick,
		activePaletteColors,
	};
};
export { ColorScheme, useColorSchemeStep };
