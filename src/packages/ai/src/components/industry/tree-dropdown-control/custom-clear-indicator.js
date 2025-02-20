import { components } from 'react-select';
import { Icon } from '@wordpress/components';

const CustomClearIndicator = ( props ) => {
	return (
		<components.ClearIndicator { ...props }>
			<Icon size={ 15 } icon={ 'trash' } />
		</components.ClearIndicator>
	);
};
export { CustomClearIndicator };
