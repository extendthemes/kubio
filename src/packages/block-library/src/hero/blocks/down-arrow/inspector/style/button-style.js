import _ from 'lodash';
import { withComputedData } from '@kubio/core';
import {
	DataHelperContextFromClientId,
	StyleInspectorControls,
} from '@kubio/inspectors';
import ButtonStyle from '../../../../../button/inspector/style/button-style';
import IconStyle from '../../../../../button/inspector/style/icon-style';

const Component_ = ( { computed, dataHelper } ) => {
	const { buttonId } = computed;

	return (
		dataHelper.getProp( 'downarrowType' ) === 'button' && (
			<>
				<DataHelperContextFromClientId clientId={ buttonId }>
					<ButtonStyle />
					<IconStyle />
				</DataHelperContextFromClientId>
			</>
		)
	);
};

const useComputed = ( dataHelper ) => {
	const children = dataHelper.withChildren();
	const buttonId = _.get( children, '0.clientId' );

	return {
		buttonId,
	};
};

const ComposedComponent = withComputedData( useComputed )( Component_ );

const Component = () => (
	<StyleInspectorControls>
		<ComposedComponent />
	</StyleInspectorControls>
);
export default Component;
