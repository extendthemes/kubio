import { GenerateImageIcon } from '@kubio/icons';
import { Icon } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

export const ImageGenerateEmpty = () => {
	return (
		<div className="kubio-ai-image-results-empty">
			<Icon icon={ GenerateImageIcon } />
			<p>{ __( 'Your results will appear here.', 'kubio' ) }</p>
		</div>
	);
};
