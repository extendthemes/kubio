import { BackgroundSection, BordersAndRadiusSection } from '@kubio/controls';
import { withColibriDataAutoSave } from '@kubio/core';
import { ElementsEnum, elementsByName } from '../../elements';
import _ from 'lodash';
const Panel = () => {
	const styledElement = _.get( elementsByName, ElementsEnum.CONTAINER );
	return (
		<>
			<BackgroundSection styledElement={ styledElement } />
			<BordersAndRadiusSection initialOpen={ false } />

			{ /*<KubioPanelBody title={__('Spacing', 'kubio')} initialOpen={false}>*/ }
			{ /*	<BoxUnitValueControlWithPath*/ }
			{ /*		label={__('Padding', 'kubio')}*/ }
			{ /*		path={'padding'}*/ }
			{ /*	/>*/ }

			{ /*	<BoxUnitValueControlWithPath*/ }
			{ /*		label={__('Margin', 'kubio')}*/ }
			{ /*		path={'margin'}*/ }
			{ /*	/>*/ }
			{ /*</KubioPanelBody>*/ }
		</>
	);
};

const useComputed = () => {};

const PanelWithData = withColibriDataAutoSave( useComputed )( Panel );

export default PanelWithData;
