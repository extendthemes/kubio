import {
	BordersAndRadiusWithPath,
	SelectControlWithPath,
	ToggleControlWithPath,
} from '@kubio/controls';
import {withComputedData, WithDataPathTypes} from '@kubio/core';
import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import NamesOfBlocks from '../../../blocks-list';
import {displayOptions} from "../../config";
import { ElementsEnum } from '../../elements';

const Panel = ({computed}) => {
	const {displayAs, showFlags, showNames} = computed;

	/*
		type: dropdown / flags
		border-radius
		bg color
		top offset
		padding: only on flags
	 */

	return (
		<PanelBody title={__('Language Selector Properties', 'kubio')}>
			<ToggleControlWithPath
				label={__('Show language selector', 'kubio')}
				type={WithDataPathTypes.ATTRIBUTE}
				path="show"
			/>
			<SelectControlWithPath
				options={displayOptions}
				label={__('Display as', 'kubio')}
				type={WithDataPathTypes.ATTRIBUTE}
				path="displayAs"
			/>
			{ displayAs === 'flags' &&
				<>
					<ToggleControlWithPath
						label={__('Show flags', 'kubio')}
						type={WithDataPathTypes.ATTRIBUTE}
						path="showFlags"
						disabled={!showNames}
					/>
					<ToggleControlWithPath
						label={__('Show names', 'kubio')}
						type={WithDataPathTypes.ATTRIBUTE}
						path="showNames"
						disabled={!showFlags}
					/>
				</>
			}
			<BordersAndRadiusWithPath
				path={'border'}
				type={WithDataPathTypes.STYLE}
				style={ElementsEnum.OUTER}
			/>

		</PanelBody>
	);
};

const useComputed = (dataHelper) => {
	return {
		displayAs: dataHelper.getAttribute('displayAs'),
		showFlags: dataHelper.getAttribute('showFlags'),
		showNames: dataHelper.getAttribute('showNames'),
	};
};

const PanelWithData = withComputedData(useComputed)(Panel);

export default PanelWithData;
