import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import {
	BackgroundSection,
	BordersAndRadiusSection,
	BoxUnitValueControlWithPath,
} from '@kubio/controls';
import { withColibriDataAutoSave } from '@kubio/core';
import { ElementsEnum, elementsByName } from '../../elements';
import _ from 'lodash';
const Panel = ( { computed } ) => {
	const styledElement = _.get( elementsByName, ElementsEnum.CONTAINER );
	return (
		<>
			<BackgroundSection styledElement={ styledElement } />
			<BordersAndRadiusSection initialOpen={ false } />

			{ /*<PanelBody title={__('Spacing', 'kubio')} initialOpen={false}>*/ }
			{ /*	<BoxUnitValueControlWithPath*/ }
			{ /*		label={__('Padding', 'kubio')}*/ }
			{ /*		path={'padding'}*/ }
			{ /*	/>*/ }

			{ /*	<BoxUnitValueControlWithPath*/ }
			{ /*		label={__('Margin', 'kubio')}*/ }
			{ /*		path={'margin'}*/ }
			{ /*	/>*/ }
			{ /*</PanelBody>*/ }
		</>
	);
};

const useComputed = ( dataHelper ) => {};

const PanelWithData = withColibriDataAutoSave( useComputed )( Panel );

export default PanelWithData;
