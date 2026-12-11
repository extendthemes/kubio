// eslint-disable-next-line @wordpress/no-unsafe-wp-apis -- the Kubio block editor fork's rich text hook ( kubio: export )
import { __unstableKubioUseRichText as useKubioRichText } from '@wordpress/block-editor';
import { BaseControl, Button } from '@wordpress/components';
import { useInstanceId } from '@wordpress/compose';
import { useMemo, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { formatBold, formatItalic } from '@wordpress/icons';
import { isKeyboardEvent } from '@wordpress/keycodes';
import { getActiveFormat, toggleFormat } from '@wordpress/rich-text';

// the formats a rich text outside a block can have: their button and keyboard shortcut. No link or color yet: their
// popovers take the focus, and the rich text hook takes it back to apply its selection ( user, 2026-10-15: later )
const FORMAT_BUTTONS = {
	'core/bold': {
		icon: formatBold,
		title: __( 'Bold', 'kubio' ),
		character: 'b',
	},
	'core/italic': {
		icon: formatItalic,
		title: __( 'Italic', 'kubio' ),
		character: 'i',
	},
};

// the html of the rich text value ( a string or a RichTextData )
const toHTML = ( value ) =>
	typeof value === 'string' ? value : value?.toHTMLString?.() ?? '';

/**
 * InlineRichText outside a block ( a settings screen of the editor sidebar ): the block rich text keeps its selection
 * in the block editor store, under its block, and its format buttons come from the toolbar of the selected block, so
 * outside a block it can't be formatted. This one keeps its own selection and has its own format bar ( bold and
 * italic, the ones of allowedFormats ), with the shortcuts. Built on the rich text hook of the Kubio block editor.
 *
 * @param {Object}        props
 * @param {string}        props.value          The html
 * @param {Function}      props.onChange       Sets the html
 * @param {string}        props.placeholder    The placeholder
 * @param {Array<string>} props.allowedFormats The formats ( the ones with a button here are used )
 * @param {string}        props.label          The label
 */
export const StandaloneInlineRichText = ( {
	value,
	onChange,
	placeholder,
	allowedFormats,
	label,
} ) => {
	const instanceId = useInstanceId(
		StandaloneInlineRichText,
		'kubio-inline-rich-text'
	);
	const [ selection, setSelection ] = useState( {} );
	const [ isFocused, setIsFocused ] = useState( false );

	const formats = useMemo(
		() =>
			( allowedFormats || [] ).filter(
				( name ) => FORMAT_BUTTONS[ name ]
			),
		[ allowedFormats ]
	);

	const {
		getValue,
		onChange: changeRecord,
		ref,
	} = useKubioRichText( {
		value,
		onChange: ( nextValue ) => onChange( toHTML( nextValue ) ),
		selectionStart: selection.start,
		selectionEnd: selection.end,
		onSelectionChange: ( start, end ) => setSelection( { start, end } ),
		placeholder,
		allowedFormats: formats,
		__unstableIsSelected: isFocused,
		__unstableDependencies: [],
		__unstableFormatTypeHandlerContext: {
			richTextIdentifier: instanceId,
			blockClientId: undefined,
		},
	} );

	const hasSelection =
		isFocused &&
		selection.start !== undefined &&
		selection.start !== selection.end;

	const toggle = ( name ) => {
		changeRecord( toggleFormat( getValue(), { type: name } ) );
	};

	const onKeyDown = ( event ) => {
		formats.forEach( ( name ) => {
			if (
				! isKeyboardEvent.primary(
					event,
					FORMAT_BUTTONS[ name ].character
				)
			) {
				return;
			}
			event.preventDefault();
			if ( hasSelection ) {
				toggle( name );
			}
		} );
	};

	return (
		// eslint-disable-next-line @wordpress/no-base-control-with-label-without-id -- a rich text editor, not a single input the label could point to
		<BaseControl label={ label } className="kubio-control">
			<div className="kubio-sidebar-inline-rich-text">
				<div className="kubio-rich-text__inline-format-toolbar">
					{ hasSelection ? (
						<div className="components-toolbar-group">
							{ formats.map( ( name ) => {
								const { icon, title } = FORMAT_BUTTONS[ name ];
								return (
									<Button
										key={ name }
										icon={ icon }
										label={ title }
										isPressed={
											!! getActiveFormat(
												getValue(),
												name
											)
										}
										// the text keeps the focus and its selection
										onMouseDown={ ( event ) =>
											event.preventDefault()
										}
										onClick={ () => toggle( name ) }
									/>
								);
							} ) }
						</div>
					) : (
						<div className="kubio-rich-text__inline-format-toolbar-no-selection">
							{ __( 'Select text to format it', 'kubio' ) }
						</div>
					) }
				</div>
				<div
					ref={ ref }
					className="block-editor-rich-text__editable rich-text"
					contentEditable
					suppressContentEditableWarning
					role="textbox"
					tabIndex={ 0 }
					aria-multiline="true"
					aria-label={ label }
					data-kubio-is-sidebar-rich-text="true"
					onFocus={ () => setIsFocused( true ) }
					onBlur={ () => setIsFocused( false ) }
					onKeyDown={ onKeyDown }
				/>
			</div>
		</BaseControl>
	);
};

export const canUseStandaloneInlineRichText = !! useKubioRichText;
