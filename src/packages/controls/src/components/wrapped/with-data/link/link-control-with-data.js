// TODO fix this - move in style-controls
import { withComputedData } from '@kubio/core';
import _ from 'lodash';
import LinkConfig from '../../../link-control';
import { LinkControl } from '../../../link-control/link-control';

const computed = ( dataHelper ) => {
	const link = dataHelper.getAttribute( 'link', {} );
	const mergedValue = _.merge( {}, LinkConfig.defaultValue, link );
	const linkOpenValues = LinkConfig.linkOpen.values;
	const linkIs = {
		sameWindow: mergedValue.typeOpenLink === linkOpenValues.SAME_WINDOW,
		newWindow: mergedValue.typeOpenLink === linkOpenValues.NEW_WINDOW,
		lightbox: mergedValue.typeOpenLink === linkOpenValues.LIGHT_BOX,
	};
	return {
		link: mergedValue,
		linkIs,
	};
};

const LinkControlWithData = withComputedData( computed )( LinkControl );

export { LinkControlWithData };
