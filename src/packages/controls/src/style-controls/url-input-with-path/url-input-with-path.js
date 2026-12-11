import { withColibriPath } from '@kubio/core';
import { URLInput } from '../../components';

const URLInputWithPath_ = ( {
	value,
	onChange,
	label,
	allowSettings,
	autoFocus,
	onClick,
} ) => {
	return (
		<>
			<URLInput
				label={ label }
				value={ value }
				onChange={ onChange }
				allowSettings={ allowSettings }
				onClick={ onClick }
				// eslint-disable-next-line jsx-a11y/no-autofocus -- passed through, the caller decides
				autoFocus={ autoFocus }
			/>
		</>
	);
};

const URLInputWithPath = withColibriPath( URLInputWithPath_ );
export { URLInputWithPath };
