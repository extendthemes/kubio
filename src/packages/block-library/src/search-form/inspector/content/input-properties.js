import { __ } from '@wordpress/i18n';
import { WithDataPathTypes } from '@kubio/core';
import { InputControlWithPath } from '@kubio/controls';

const InputProperties = () => {
	return (
		<InputControlWithPath
			label={ __( 'Placeholder text', 'kubio' ) }
			type={ WithDataPathTypes.ATTRIBUTE }
			path="placeholderText"
		/>
	);
};

export { InputProperties };
