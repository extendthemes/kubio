import { withColibriPath } from '@kubio/core';
import { BaseControl } from '@wordpress/components';
import { TextareaControl } from '../../components/textarea-control';

const TextareaControlWithPath_ = ( props ) => {
	// styledComponent comes from withColibriPath, not a prop of the textarea: it ended up on the DOM
	const { value, onChange, styledComponent, ...rest } = props;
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
