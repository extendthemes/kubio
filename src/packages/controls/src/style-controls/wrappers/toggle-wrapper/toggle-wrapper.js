import { ToggleControl } from '@wordpress/components';
import { withColibriPath } from '@kubio/core';

const ToggleControlWithPath_ = ( props ) => {
	const {
		value,
		onChange,
		// withColibriPath props the toggle does not use: not passed to the core toggle ( they reached its input )
		styledComponent,
		onReset,
		mergeData,
		...rest
	} = props;
	return (
		<ToggleControl
			className={ 'kubio-toggle-control' }
			{ ...rest }
			checked={ value }
			onChange={ onChange }
		/>
	);
};

const ToggleControlWithPath = withColibriPath( ToggleControlWithPath_ );
export { ToggleControlWithPath };
