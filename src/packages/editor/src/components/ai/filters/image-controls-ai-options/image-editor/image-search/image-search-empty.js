import { SearchImageIcon } from '@kubio/icons';
import { Icon } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

export const ImageSearchEmpty = () => {
	return (
		<div className="kubio-ai-image-results-empty">
			<Icon icon={ SearchImageIcon } />
			<p>{ __( 'Your search results will appear here.', 'kubio' ) }</p>
		</div>
	);
};
