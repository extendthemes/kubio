import { useTypographyData } from '../../../../../../navigation-sidebar/navigation-general-style/style-presets/typography-presets';
import { __ } from '@wordpress/i18n';
import { useMemo } from '@wordpress/element';
import { WizardControl } from '../wizard-control';
import { TypographyList } from './typography-list';
import { typographyPresets } from './config';
const Typography = () => {
	const { typographyList, onSelectPreset, bodyTypographyHolders } =
		useTypographyStep();

	return (
		<WizardControl>
			<WizardControl.Label>
				{ __( 'Typography', 'kubio' ) }
			</WizardControl.Label>
			<TypographyList
				typographyList={ typographyList }
				onClick={ onSelectPreset }
				activeTypography={ bodyTypographyHolders }
			/>
		</WizardControl>
	);
};

const useTypographyStep = () => {
	const { mergedPresets, bodyTypographyHolders, onSelectPreset } =
		useTypographyData( { typographyPresets } );

	const typographyList = useMemo( () => {
		return mergedPresets;
	}, [ mergedPresets ] );

	return {
		bodyTypographyHolders,
		typographyList,
		onSelectPreset,
	};
};

export { Typography, useTypographyStep };
