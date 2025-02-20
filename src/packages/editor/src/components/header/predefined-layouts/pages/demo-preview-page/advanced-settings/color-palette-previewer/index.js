import { memo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { ColorPalette } from './color-palette';

const ColorPalettePreviewer = memo( ( { colorPalette } ) => {
	return (
		<tr className="kubio-predefined-layouts__color-palette-previewer">
			<td>{ __( 'Starter site colors', 'kubio' ) }</td>
			{ colorPalette && <ColorPalette colorPalette={ colorPalette } /> }
		</tr>
	);
} );

export { ColorPalettePreviewer };
