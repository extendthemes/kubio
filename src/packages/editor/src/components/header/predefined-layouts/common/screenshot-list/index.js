import { memo } from '@wordpress/element';
import _ from 'lodash';

const ScreenshotList = memo( ( { list, children = _.noop } ) => {
	return (
		<div className="kubio-predefined-layouts__screenshot-list">
			{ list.map( ( item ) => children( item ) ) }
		</div>
	);
} );

export { ScreenshotList };
