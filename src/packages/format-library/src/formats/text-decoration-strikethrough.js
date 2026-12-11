import { ToolbarStrikethroughControl } from '@kubio/controls';
import { RichTextShortcut } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import { TextToolbarItem } from '../common/text-toolbar-item';

const cssProperty = 'text-decoration';

const Edit = ( { value, onChange, nodeType } ) => {
	const onToggle = () => {
		const newStyle =
			value[ cssProperty ] === 'line-through' ? 'none' : 'line-through';
		onChange( { [ cssProperty ]: newStyle } );
	};

	return (
		<>
			<RichTextShortcut type="primary" character="d" onUse={ onToggle } />
			<TextToolbarItem>
				<ToolbarStrikethroughControl
					onChange={ ( { decoration } ) =>
						onChange( { [ cssProperty ]: decoration } )
					}
					value={ { decoration: value[ cssProperty ] } }
					nodeType={ nodeType }
				/>
			</TextToolbarItem>
		</>
	);
};

export default {
	title: __( 'Strikethrough', 'kubio' ),
	name: 'kubio/text-decoration-strikethrough',
	cssProperties: [ cssProperty ],
	tagName: 'span',
	className: 'kubio-has-text-decoration-strikethrough',
	edit: Edit,
};
