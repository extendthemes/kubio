import { ToolbarItalicControl } from '@kubio/controls';
import {
	__unstableRichTextInputEvent as RichTextInputEvent,
	RichTextShortcut,
} from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import { TextToolbarItem } from '../common/text-toolbar-item';

export const formatName = 'kubio/font-style';
const cssProperty = 'font-style';

const Edit = ( { value, onChange, nodeType } ) => {
	const onToggle = () => {
		const newStyle =
			value[ cssProperty ] === 'italic' ? 'normal' : 'italic';
		onChange( { [ cssProperty ]: newStyle } );
	};

	return (
		<>
			<RichTextShortcut type="primary" character="i" onUse={ onToggle } />
			<TextToolbarItem>
				<ToolbarItalicControl
					onChange={ ( { style } ) =>
						onChange( { [ cssProperty ]: style } )
					}
					value={ { style: value[ cssProperty ] } }
					nodeType={ nodeType }
				/>
			</TextToolbarItem>
			<RichTextInputEvent inputType="formatItalic" onInput={ onToggle } />
		</>
	);
};

export default {
	title: __( 'Italic', 'kubio' ),
	name: formatName,
	cssProperties: [ cssProperty ],
	tagName: 'span',
	className: 'kubio-has-font-style',
	edit: Edit,
};
