import { memo } from '@wordpress/element';
import { Icon } from '@wordpress/components';
import { KubioLoader } from '@kubio/icons';

const LoadingContent = memo( () => {
	return (
		<div className="kubio-predefined-layouts__preview-page__sidebar__content--is-loading">
			<Icon icon={ KubioLoader } />;
		</div>
	);
} );

export { LoadingContent };
