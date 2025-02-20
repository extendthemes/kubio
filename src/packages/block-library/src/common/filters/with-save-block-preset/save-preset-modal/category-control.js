import { memo, useMemo } from '@wordpress/element';
import { GutentagSelectControl } from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import { usePresetModalContext } from './use-preset-modal-context';
import _ from 'lodash';

const CategoryControl = memo( () => {
	const { state, setState, categoryOptions, currentBlockSupportsCategory } =
		usePresetModalContext();

	const onCategoryChange = ( newValue ) => {
		setState( { ...state, category: newValue } );
	};

	if ( ! currentBlockSupportsCategory ) {
		return <></>;
	}
	return (
		<GutentagSelectControl
			label={ __( 'Category', 'kubio' ) }
			value={ state.category }
			options={ categoryOptions }
			onChange={ onCategoryChange }
		/>
	);
} );

export { CategoryControl };
