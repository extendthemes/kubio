import _ from 'lodash';
import { withComputedData } from '@kubio/core';
import {
	DataHelperContextFromClientId,
	StyleInspectorControls,
} from '@kubio/inspectors';
import IconSection from '../../../../../icon/inspector/style/icon';
import BackgroundAndBorderSection from '../../../../../icon/inspector/style/background-and-border';
import { ElementsEnum } from '../../../../../icon/elements';

const Component_ = ( { computed, dataHelper } ) => {
	const { iconId } = computed;
	const styledElement = ElementsEnum.ICON;

	return (
		dataHelper.getProp( 'downarrowType' ) === 'icon' && (
			<DataHelperContextFromClientId clientId={ iconId }>
				<IconSection styledElement={ styledElement } />
				<BackgroundAndBorderSection styledElement={ styledElement } />
			</DataHelperContextFromClientId>
		)
	);
};

const useComputed = ( dataHelper ) => {
	const children = dataHelper.withChildren();
	const iconId = _.get( children, '0.clientId' );

	return {
		iconId,
	};
};

const ComposedComponent = withComputedData( useComputed )( Component_ );

const Component = () => (
	<StyleInspectorControls>
		<ComposedComponent />
	</StyleInspectorControls>
);

export default Component;
