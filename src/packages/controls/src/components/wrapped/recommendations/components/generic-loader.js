import { KubioLoader } from '@kubio/icons';
import { Icon } from '@wordpress/components';

const GenericLoader = ( { message = 'Loading...' } ) => {
	return (
		<div
			className={
				'kubio-placeholder-container  kubio-recommendation-loader__container'
			}
		>
			<Icon icon={ KubioLoader } />
			{ message }
		</div>
	);
};

export { GenericLoader };
