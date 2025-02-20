import { ColorIndicator } from '@kubio/controls';
import { memo, useMemo } from '@wordpress/element';

const ColorPalette = memo( ( { colorPalette } ) => {
	const colors = useMemo( () => {
		return colorPalette.map(
			( { color } ) => `rgb(${ color.join( ',' ) }`
		);
	}, [ colorPalette ] );

	return (
		<td className="kubio-predefined-layouts__color-palette-previewer__list">
			{ colors.map( ( color, index ) => {
				return <ColorIndicator key={ index } value={ color } />;
			} ) }
		</td>
	);
} );

export { ColorPalette };
