import { ToolbarUnderlineControl } from '@kubio/controls';
import {
	__unstableRichTextInputEvent as RichTextInputEvent,
	RichTextShortcut,
} from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import { TextToolbarItem } from '../common/text-toolbar-item';

const cssProperty = 'text-decoration';

const Edit = ( { value, onChange, nodeType } ) => {
	const onToggle = () => {
		const newStyle =
			value[ cssProperty ] === 'underline' ? 'none' : 'underline';
		onChange( { [ cssProperty ]: newStyle } );
	};

	return (
		<>
			<RichTextShortcut type="primary" character="u" onUse={ onToggle } />
			<TextToolbarItem>
				<ToolbarUnderlineControl
					onChange={ ( { decoration } ) =>
						onChange( { [ cssProperty ]: decoration } )
					}
					value={ { decoration: value[ cssProperty ] } }
					nodeType={ nodeType }
				/>
			</TextToolbarItem>
			<RichTextInputEvent
				inputType="formatUnderline"
				onInput={ onToggle }
			/>
		</>
	);
};

export default {
	title: __( 'Underline', 'kubio' ),
	name: 'kubio/text-decoration-underline',
	cssProperties: [ cssProperty ],
	tagName: 'span',
	className: 'kubio-has-text-decoration-underline',
	edit: Edit,
};
