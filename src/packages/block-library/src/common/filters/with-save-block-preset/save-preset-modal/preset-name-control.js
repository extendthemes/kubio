import { __ } from '@wordpress/i18n';
import { memo } from '@wordpress/element';
import { usePresetModalContext } from './use-preset-modal-context';
import { InputControl } from '@kubio/controls';

const PresetNameControl = memo( () => {
	const { state, setState, blockNameLabel } = usePresetModalContext();

	const onEditingName = ( newValue ) => {
		// max 100 chars and only spaces, letters and numbers.
		if ( newValue.length > 100 || newValue.match( /[^A-Za-z0-9 \-_]+/ ) ) {
			setState( {
				...state,
				isValid: false,
			} );

			return;
		}

		setState( {
			...state,
			name: newValue,
			isValid: true,
		} );
	};

	return (
		<div className={ 'kubio-save-snippet-popup__option' }>
			<InputControl
				label={ __( 'Block preset name', 'kubio' ) }
				autoComplete="off"
				inline={ true }
				placeholder={ __( 'Ex:', 'kubio' ) + ' ' + blockNameLabel }
				value={ state.name }
				onChange={ onEditingName }
			/>
		</div>
	);
} );

export { PresetNameControl };
