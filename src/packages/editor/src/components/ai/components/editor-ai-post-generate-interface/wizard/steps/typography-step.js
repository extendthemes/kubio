import {
	TypographyPresetItem,
	useTypographyData,
	PresetList,
} from '../../../../../sidebar/areas/style-presets/typography-presets';
import { __ } from '@wordpress/i18n';
import { useEffect, useMemo } from '@wordpress/element';
import { StepWrapper } from './step-wrapper';
import _ from 'lodash';
import { useWizardData } from '../index';

const TypographyStep = () => {
	const {
		activePresetWithData,
		restOfPresets,
		onSelectPreset,
		bodyTypographyHolders,
	} = useTypographyStep();

	return (
		<StepWrapper>
			<h2>{ __( 'Typography', 'kubio' ) }</h2>
			<p>
				{ __(
					'Are you happy with the family fonts selected by Kubio AI?',
					'kubio'
				) }
			</p>
			<div className="kubio-editor-ai-post-generate-interface__wizard__preset-list__first-item">
				<PresetList scrollIntoView={ false }>
					<TypographyPresetItem
						preset={ activePresetWithData }
						index={ 0 }
						bodyTypographyHolders={ bodyTypographyHolders }
						onSelect={ onSelectPreset }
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
				{ restOfPresets.map( ( preset, index ) => {
					return (
						<TypographyPresetItem
							key={ index }
							preset={ preset }
							index={ index + 1 }
							bodyTypographyHolders={ bodyTypographyHolders }
							onSelect={ onSelectPreset }
						/>
					);
				} ) }
			</PresetList>
		</StepWrapper>
	);
};

const useTypographyStep = () => {
	const { mergedPresets, bodyTypographyHolders, onSelectPreset } =
		useTypographyData();
	const { wizardContextData, onWizardDataChange } = useWizardData();
	//It's intended that we don't have dependency. So the first element does not change when you select different presets
	const { activePresetWithData, restOfPresets } = useMemo( () => {
		let { activePresetWithData = null, restOfPresets = [] } =
			wizardContextData;

		//if the data was already stored in the wizard context we reuse it. This is needed for cases where you go back and
		//forth with steps after you change the preset to keep the initial value
		if ( activePresetWithData ) {
			return {
				activePresetWithData,
				restOfPresets,
			};
		}

		const currentHeadingFamily = _.get(
			bodyTypographyHolders,
			'h1.family'
		);
		const currentParagraphFamily = _.get(
			bodyTypographyHolders,
			'p.family'
		);

		mergedPresets.forEach( ( preset ) => {
			const headingFamily = preset.h1.family;
			const paragraphFamily = preset.p.family;

			const isActive =
				currentHeadingFamily === headingFamily &&
				currentParagraphFamily === paragraphFamily;
			if ( isActive ) {
				activePresetWithData = preset;
			} else {
				restOfPresets.push( preset );
			}
		} );

		const result = {
			activePresetWithData,
			restOfPresets,
		};

		onWizardDataChange( result );

		return result;
	}, [] );

	return {
		activePresetWithData,
		restOfPresets,
		onSelectPreset,
		bodyTypographyHolders,
	};
};

export { TypographyStep };
