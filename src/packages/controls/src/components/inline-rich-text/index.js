import { withColibriPath } from '@kubio/core';
import {
	BlockControls,
	RichText,
	store as blockEditorStore,
	useBlockEditContext,
} from '@wordpress/block-editor';
import { BaseControl, SlotFillProvider } from '@wordpress/components';
import { useInstanceId } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { create, getActiveFormats } from '@wordpress/rich-text';
import {
	canUseStandaloneInlineRichText,
	StandaloneInlineRichText,
} from './standalone';
import {
	TAG_FORMAT,
	TAGS_IDENTIFIER_PREFIX,
	TagsMenu,
	useTagsCompleters,
	useTagsSelection,
} from './tags';

// the html of the rich text value ( a string or a RichTextData )
const toHTML = ( value ) =>
	typeof value === 'string' ? value : value?.toHTMLString?.() ?? '';

const defaultFormats = [
	'kubio/text-color',
	'kubio/font-weight',
	'kubio/text-decoration-underline',
	'kubio/font-style',
];

/**
 * A rich text field in the sidebar or a toolbar popover: the format bar on top ( the formats when text is selected ).
 *
 * @param {Object}                                props
 * @param {string}                                props.value          The html.
 * @param {Function}                              props.onChange       Sets the html.
 * @param {string}                                props.placeholder    The placeholder.
 * @param {Array<string>}                         props.allowedFormats The formats.
 * @param {string}                                props.label          The label.
 * @param {boolean}                               props.multiline      Several lines.
 * @param {Array<{label: string, value: string}>} props.tags           Tags ( {year} ): a Tags menu in the format bar,
 *                                                                     "{" lists them, they show as pills.
 */
const BlockInlineRichText = ( {
	value,
	onChange,
	placeholder,
	allowedFormats = defaultFormats,
	label,
	multiline = false,
	tags,
} ) => {
	const instanceId = useInstanceId( BlockInlineRichText );
	const hasTags = !! tags?.length;
	// a field with tags has its own identifier: the pills show only in it
	const identifier = hasTags
		? `${ TAGS_IDENTIFIER_PREFIX }${ instanceId }`
		: undefined;
	const formats = useMemo(
		() => ( hasTags ? [ ...allowedFormats, TAG_FORMAT ] : allowedFormats ),
		[ allowedFormats, hasTags ]
	);
	const autocompleters = useTagsCompleters( tags );
	useTagsSelection( { value: toHTML( value ), identifier } );

	// the selection: a range ( true ), a caret ( its offset ) or none ( false ); primitives, so the select stays stable
	const selection = useSelect( ( select ) => {
		const { getSelectionStart, getSelectionEnd } =
			select( blockEditorStore );

		const selectionStart = getSelectionStart();
		const selectionEnd = getSelectionEnd();

		const unset =
			selectionStart.offset === undefined ||
			selectionEnd.offset === undefined;
		if ( unset ) {
			return false;
		}

		if ( selectionStart.offset !== selectionEnd.offset ) {
			return true;
		}

		return selectionStart.offset;
	}, [] );

	// a caret inside formatted text ( a link, a colored word ) shows the formats too: they change the whole formatted run
	const isCaretInFormat = useMemo( () => {
		if ( typeof selection !== 'number' ) {
			return false;
		}
		const record = create( { html: toHTML( value ) } );
		return getActiveFormats( {
			...record,
			start: selection,
			end: selection,
		} ).some( ( format ) => format.type !== TAG_FORMAT );
	}, [ selection, value ] );

	const hasSelection = true === selection || isCaretInFormat;

	return (
		// eslint-disable-next-line @wordpress/no-base-control-with-label-without-id -- a rich text editor, not a single input the label could point to
		<BaseControl label={ label } className="kubio-control">
			<div className="kubio-sidebar-inline-rich-text">
				<SlotFillProvider>
					<div className="kubio-rich-text__inline-format-toolbar">
						{ /* the formats when text is selected, the hint otherwise ( a css sibling rule hid the hint, it failed
						in the toolbar popovers, where the formats render in other markup ) */ }
						{ hasSelection ? (
							<BlockControls.Slot group="inline" />
						) : (
							<div className="kubio-rich-text__inline-format-toolbar-no-selection">
								{ __( 'Select text to format it', 'kubio' ) }
							</div>
						) }
						{ hasTags && (
							<TagsMenu
								tags={ tags }
								value={ value }
								onChange={ onChange }
								identifier={ identifier }
							/>
						) }
					</div>
					<RichText
						tagName="div"
						identifier={ identifier }
						value={ value }
						onChange={ onChange }
						placeholder={ placeholder }
						allowedFormats={ formats }
						autocompleters={ autocompleters }
						multiline={ multiline }
						data-kubio-is-sidebar-rich-text="true"
					/>
				</SlotFillProvider>
			</div>
		</BaseControl>
	);
};

/**
 * InlineRichText in a block ( an inspector, a toolbar popover ) as above; outside a block ( a settings screen of the
 * editor sidebar ) the standalone one, with its own selection and format bar ( standalone.js; no tags there ).
 *
 * @param {Object} props The InlineRichText props
 */
export const InlineRichText = ( props ) => {
	const { clientId } = useBlockEditContext();
	if ( ! clientId && canUseStandaloneInlineRichText ) {
		return <StandaloneInlineRichText { ...props } />;
	}
	return <BlockInlineRichText { ...props } />;
};

const InlineRichTextWithPath = withColibriPath( InlineRichText );

InlineRichText.defaultFormats = defaultFormats;
InlineRichTextWithPath.defaultFormats = defaultFormats;

export { InlineRichTextWithPath };
