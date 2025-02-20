import { useTypographyData } from '../../../../../../sidebar/areas/style-presets/typography-presets';
import { __ } from '@wordpress/i18n';
import { useEffect, useMemo } from '@wordpress/element';
import { WizardControl } from '../wizard-control';
import _ from 'lodash';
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
		return mergedPresets.slice( 0, 12 );
	}, [ mergedPresets ] );

	return {
		bodyTypographyHolders,
		typographyList,
		onSelectPreset,
	};
};

export { Typography, useTypographyStep };
