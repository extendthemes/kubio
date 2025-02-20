import { __ } from '@wordpress/i18n';
import { usePresetModalContext } from './use-preset-modal-context';
import { memo } from '@wordpress/element';

const ValidationMessages = memo( () => {
	const { state } = usePresetModalContext();
	if ( state.isValid ) {
		return <></>;
	}
	return (
		<span className="kubio-save-snippet-popup__name-error">
			{ __(
				'Only letters and numbers are allowed (Max 100 characters).',
				'kubio'
			) }
		</span>
	);
} );

export { ValidationMessages };
