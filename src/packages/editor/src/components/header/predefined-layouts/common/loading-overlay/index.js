import { Icon } from '@wordpress/components';
import { KubioLoader } from '@kubio/icons';
import { memo } from '@wordpress/element';

const LoadingOverlay = memo( () => {
	return (
		<div className="kubio-predefined-layouts__loading-overlay">
			<Icon icon={ KubioLoader } />;
		</div>
	);
} );

export { LoadingOverlay };
