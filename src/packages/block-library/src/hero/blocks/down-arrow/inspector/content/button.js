import _ from 'lodash';
import { withComputedData } from '@kubio/core';
import { DataHelperContextFromClientId } from '@kubio/inspectors';
import ButtonProperties from '../../../../../button/inspector/content/button-properties';

const Panel = ( { computed, dataHelper } ) => {
	const { buttonId } = computed;

	return (
		dataHelper.getProp( 'downarrowType' ) === 'button' && (
			<DataHelperContextFromClientId clientId={ buttonId }>
				<ButtonProperties
					dynamicLink={ true }
					withAlign={ false }
					withInspector={ false }
					withPanel={ false }
					showGroup={ false }
				/>
			</DataHelperContextFromClientId>
		)
	);
};

const useComputed = ( dataHelper ) => {
	const children = dataHelper.withChildren();
	const buttonId = _.get( children, '0.options.clientId' );

	return {
		buttonId,
	};
};
const DownArrowButton = withComputedData( useComputed )( Panel );

export default DownArrowButton;
