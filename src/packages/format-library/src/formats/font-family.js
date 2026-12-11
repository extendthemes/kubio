import { ToolbarFontFamilyAndSizeControl } from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import { TextToolbarItem } from '../common/text-toolbar-item';
import { phpTrim } from '@kubio/utils';
import { useMemo } from '@wordpress/element';
import { isUndefined } from 'lodash';

export const formatName = 'kubio/font-family';

const helperPropToCSSProp = {
	family: 'font-family',
	size: 'font-size',
};

const Edit = ( { value, onChange, nodeType, onRemove, isInline } ) => {
	const onFontOrSizeChange = ( { size, family } ) => {
		const nextValue = {};
		if ( ! isUndefined( size ) ) {
			nextValue[ 'font-size' ] = size;
		}
		if ( ! isUndefined( family ) ) {
			nextValue[ 'font-family' ] = `"${ family }"`;
		}
		onChange( nextValue );
	};

	const normalizedValue = useMemo( () => {
		return {
			size: value[ 'font-size' ],
			family: phpTrim( value[ 'font-family' ], '"' ),
		};
	}, [ value ] );

	const onReset = ( path ) => {
		if ( path ) {
			return onRemove( [ helperPropToCSSProp[ path ] ] );
		}

		onRemove();
	};

	return (
		<>
			<TextToolbarItem>
				<ToolbarFontFamilyAndSizeControl
					withLinkedNotice={ ! isInline }
					onChange={ onFontOrSizeChange }
					value={ normalizedValue }
					nodeType={ nodeType }
					onReset={ onReset }
				/>
			</TextToolbarItem>
		</>
	);
};

export default {
	title: __( 'Font Family', 'kubio' ),
	name: formatName,
	cssProperties: [ 'font-family', 'font-size' ],
	tagName: 'span',
	className: 'kubio-has-font-family',
	edit: Edit,
};
