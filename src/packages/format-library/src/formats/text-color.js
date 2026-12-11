import {
	inlineTextFill,
	ToolbarTextColorControl,
	useGradientText,
} from '@kubio/controls';
import { useKubioBlockContext } from '@kubio/core';
import { __ } from '@wordpress/i18n';
import { TextToolbarItem } from '../common/text-toolbar-item';

export const formatName = 'kubio/text-color';
// the color, and a gradient or an image drawn through the letters of a selection
const cssProperties = [ 'color', 'background-image' ];

const Edit = ( { value, onChange, nodeType, onRemove, isInline } ) => {
	const { dataHelper } = useKubioBlockContext() || {};
	// gradient or image text: the whole text of a heading or a text block is its background, a selection the format's
	// own background image
	const blockFill = useGradientText( {
		dataHelper,
		enabled: ! isInline,
	} );
	const gradientText = isInline
		? inlineTextFill( { value, onChange, onRemove } )
		: blockFill;
	return (
		<TextToolbarItem>
			<ToolbarTextColorControl
				onChange={ onChange }
				onReset={ onRemove }
				value={ value }
				nodeType={ nodeType }
				withLinkedNotice={ ! isInline }
				gradientText={ gradientText }
			/>
		</TextToolbarItem>
	);
};

export default {
	title: __( 'Bold', 'kubio' ),
	name: formatName,
	cssProperties,
	tagName: 'span',
	className: 'kubio-has-inline-color',
	edit: Edit,
};
