import _ from 'lodash';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { IconPickerWithPath } from '@kubio/controls';
import { DataHelperContextFromClientId } from '@kubio/inspectors';

const Panel = ( { computed, dataHelper } ) => {
	const { iconId } = computed;
	if ( dataHelper.getProp( 'downarrowType' ) === 'icon' ) {
		return (
			<DataHelperContextFromClientId clientId={ iconId }>
				<IconPickerWithPath
					path="name"
					type={ WithDataPathTypes.ATTRIBUTE }
				/>
			</DataHelperContextFromClientId>
		);
	}

	return <></>;
};

const useComputed = ( dataHelper ) => {
	const children = dataHelper.withChildren();
	const iconId = _.get( children, '0.options.clientId' );

	return {
		iconId,
	};
};
const DownArrowIcon = withComputedData( useComputed )( Panel );

export default DownArrowIcon;
