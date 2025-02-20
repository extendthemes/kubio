import { withColibriPath } from '@kubio/core';
import { BaseControl } from '@wordpress/components';
import { TextareaControl } from '../../components/textarea-control';

const TextareaControlWithPath_ = ( props ) => {
	const { value, onChange, ...rest } = props;
	return (
		<>
			<BaseControl className="kubio-control">
				<TextareaControl
					{ ...rest }
					value={ value }
					onChange={ onChange }
				/>
			</BaseControl>
		</>
	);
};

const TextareaControlWithPath = withColibriPath( TextareaControlWithPath_ );
export { TextareaControlWithPath };
