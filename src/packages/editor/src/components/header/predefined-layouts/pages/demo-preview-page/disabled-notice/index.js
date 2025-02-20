import { useCheckDisabledImport } from '../use-check-disabled-import';
import { memo, useMemo } from '@wordpress/element';

import _ from 'lodash';
const DisabledNotice = memo( ( { onAction = _.noop, ...props } ) => {
	const { text: NoticeText, isDisabled } = useCheckDisabledImport();

	return (
		<div className="kubio-predefined-layouts__disabled-notice__outer">
			{ NoticeText && isDisabled && (
				<div className="kubio-predefined-layouts__disabled-notice">
					<NoticeText onAction={ onAction } { ...props } />
				</div>
			) }
		</div>
	);
} );

export * from './notice-text';
export * from './notices';

export { DisabledNotice };
