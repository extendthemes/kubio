import { useCallback, useEffect, useState } from '@wordpress/element';
import { ToggleGroup } from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import _ from 'lodash';

const freeProValues = {
	ALL: 'all',
	FREE: 'free',
	PRO: 'pro',
};

const freeProOptions = [
	{ label: __( 'ALL', 'kubio' ), value: freeProValues.ALL },
	{ label: __( 'FREE', 'kubio' ), value: freeProValues.FREE },
	{ label: __( 'PRO', 'kubio' ), value: freeProValues.PRO },
];

const FreeProToggle = ( { value, onChange = _.noop } ) => {
	const [ internalValue, setInternalValue ] = useState( freeProValues.ALL );

	useEffect( () => {
		if ( internalValue !== value ) {
			setInternalValue( value );
		}
	}, [ value ] );

	const onToggleChange = useCallback(
		( newValue ) => {
			setInternalValue( newValue );
			onChange( newValue );
		},
		[ onChange, setInternalValue ]
	);

	return (
		<>
			<div className="kubio-predefined-layouts__free-pro-toggle">
				<ToggleGroup
					value={ internalValue }
					options={ freeProOptions }
					onChange={ onToggleChange }
				/>
			</div>
		</>
	);
};

export { FreeProToggle, freeProValues };
