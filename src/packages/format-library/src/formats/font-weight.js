import { ToolbarBoldControl } from '@kubio/controls';
import {
	__unstableRichTextInputEvent as RichTextInputEvent,
	RichTextShortcut,
} from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import { normalizeWeight } from '../common/css';
import { TextToolbarItem } from '../common/text-toolbar-item';

export const formatName = 'kubio/font-weight';
const cssProperty = 'font-weight';

const Edit = ( { value, onChange, nodeType } ) => {
	const cssValue = normalizeWeight( value[ cssProperty ] );

	const onToggle = () => {
		const newWeight = cssValue === 700 ? 400 : 700;
		onChange( { [ cssProperty ]: newWeight } );
	};

	return (
		<>
			<RichTextShortcut type="primary" character="b" onUse={ onToggle } />
			<TextToolbarItem>
				<ToolbarBoldControl
					onChange={ ( { weight } ) =>
						onChange( { [ cssProperty ]: weight } )
					}
					value={ { weight: cssValue } }
					nodeType={ nodeType }
				/>
			</TextToolbarItem>
			<RichTextInputEvent inputType="formatBold" onInput={ onToggle } />
		</>
	);
};

export default {
	title: __( 'Bold', 'kubio' ),
	name: formatName,
	cssProperties: [ cssProperty ],
	tagName: 'span',
	className: 'kubio-has-font-weight',
	edit: Edit,
};
