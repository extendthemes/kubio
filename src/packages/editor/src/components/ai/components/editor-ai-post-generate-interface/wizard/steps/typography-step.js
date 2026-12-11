import { useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import _ from 'lodash';
import {
	PresetList,
	TypographyPresetItem,
	useTypographyData,
} from '../../../../../navigation-sidebar/navigation-general-style/style-presets/typography-presets';
import { useWizardData } from '../index';
import { StepWrapper } from './step-wrapper';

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
		let {
			activePresetWithData: activePreset = null,
			restOfPresets: otherPresets = [],
		} = wizardContextData;

		//if the data was already stored in the wizard context we reuse it. This is needed for cases where you go back and
		//forth with steps after you change the preset to keep the initial value
		if ( activePreset ) {
			return {
				activePresetWithData: activePreset,
				restOfPresets: otherPresets,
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
				activePreset = preset;
			} else {
				otherPresets.push( preset );
			}
		} );

		const result = {
			activePresetWithData: activePreset,
			restOfPresets: otherPresets,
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
