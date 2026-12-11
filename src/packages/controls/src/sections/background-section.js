import { WithDataPathTypes } from '@kubio/core';
import { __ } from '@wordpress/i18n';
import _ from 'lodash';
import { KubioPanelBody } from '../components';
import { BackgroundControlWithPath } from '../style-controls/wrappers/background-control-with-wrapper';

const BackgroundSection = ( {
	styledElement,
	style,
	showPanelWrapper = true,
	dataHelper,
	// under the control, in its panel ( e.g. the section's pointer to the PRO background options )
	children,
} ) => {
	const filters = _.get( styledElement, [
		'supports',
		'filters',
		'background',
	] );
	const commonOptions = {};
	if ( style ) {
		commonOptions.style = style;
	}

	const control = (
		<>
			<BackgroundControlWithPath
				type={ WithDataPathTypes.STYLE }
				path={ 'background' }
				dataHelper={ dataHelper }
				filters={ filters }
				{ ...commonOptions }
			/>
			{ children }
		</>
	);

	return (
		<>
			{ showPanelWrapper === true ? (
				<KubioPanelBody
					className={ 'kubio-section-background-panel' }
					title={ __( 'Background', 'kubio' ) }
				>
					{ control }
				</KubioPanelBody>
			) : (
				control
			) }
		</>
	);
};

export { BackgroundSection };
