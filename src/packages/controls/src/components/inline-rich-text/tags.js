import { store as blockEditorStore } from '@wordpress/block-editor';
import { Button } from '@wordpress/components';
import { select, useRegistry, useSelect } from '@wordpress/data';
import { useCallback, useEffect, useMemo, useRef } from '@wordpress/element';
import { __, _x } from '@wordpress/i18n';
import {
	applyFormat,
	create,
	insert,
	registerFormatType,
	store as richTextStore,
	toHTMLString,
} from '@wordpress/rich-text';
import { KubioPopover } from '../kubio-popover';

// Tags in a text field ( {year}, {site-name}, {post_title} ): plain text in the saved value, replaced when the block
// renders ( PHP ). While editing they show as pills, can be picked from the Tags menu or by typing "{".

export const TAG_FORMAT = 'kubio/rich-text-tag';
export const TAGS_IDENTIFIER_PREFIX = 'kubio-tags-';
const TAG_PATTERN = /\{[a-z0-9_-]+\}/gi;

// the pills: an editor only format ( a format with a prepare editable tree handler is removed before the value is
// saved ), only in the fields with tags ( their rich text identifier ), not in every rich text of the page
if ( ! select( richTextStore ).getFormatType( TAG_FORMAT ) ) {
	registerFormatType( TAG_FORMAT, {
		// translators: the name of the text format for a dynamic tag ( placeholder replaced by site data, e.g. the site title ) inserted in a text, not a post tag
		title: _x( 'Tag', 'a dynamic data tag in a text', 'kubio' ),
		tagName: 'span',
		className: 'kubio-rich-text-tag',
		interactive: false,
		edit: () => null,
		__experimentalCreatePrepareEditableTree:
			( props, { richTextIdentifier } ) =>
			( formats, text ) => {
				if (
					! richTextIdentifier?.startsWith( TAGS_IDENTIFIER_PREFIX )
				) {
					return formats;
				}

				let value = { formats, text };
				for ( const match of text.matchAll( TAG_PATTERN ) ) {
					value = applyFormat(
						value,
						{ type: TAG_FORMAT },
						match.index,
						match.index + match[ 0 ].length
					);
				}
				return value.formats;
			},
	} );
}

// where an offset falls strictly inside a tag: the tag start and end, or null
const findTagAround = ( text, offset ) => {
	for ( const match of text.matchAll( TAG_PATTERN ) ) {
		const start = match.index;
		const end = start + match[ 0 ].length;
		if ( start < offset && offset < end ) {
			return { start, end };
		}
	}
	return null;
};

// an offset inside a tag moved to its edge: toward the way it moved ( `previous`: the offset it moved from, a keyboard
// step ), else the fallback edge ( 'start', 'end' or 'nearest' )
const snapOffset = ( text, offset, previous, fallback ) => {
	const tag = findTagAround( text, offset );
	if ( ! tag ) {
		return offset;
	}
	if ( previous !== undefined && previous !== offset ) {
		return previous < offset ? tag.end : tag.start;
	}
	if ( 'nearest' === fallback ) {
		return offset - tag.start <= tag.end - offset ? tag.start : tag.end;
	}
	return tag[ fallback ];
};

/**
 * A tag is one piece: the caret or a selection end inside it moves to its edge, so no format covers a part of it
 * ( `{<span>ye</span>ar}` is no longer a tag when the block renders ).
 *
 * @param {Object} props
 * @param {string} props.value      The field value ( html ).
 * @param {string} props.identifier The rich text identifier of the field ( undefined: no tags ).
 */
export const useTagsSelection = ( { value, identifier } ) => {
	const registry = useRegistry();
	const previous = useRef( {} );

	const selection = useSelect(
		( selectFrom ) => {
			if ( ! identifier ) {
				return null;
			}
			const { getSelectionStart, getSelectionEnd } =
				selectFrom( blockEditorStore );
			const start = getSelectionStart();
			const end = getSelectionEnd();
			if (
				start?.attributeKey !== identifier ||
				start?.offset === undefined ||
				end?.offset === undefined
			) {
				return null;
			}
			return `${ start.clientId }|${ start.offset }|${ end.offset }`;
		},
		[ identifier ]
	);

	useEffect( () => {
		if ( ! selection ) {
			previous.current = {};
			return;
		}
		const [ clientId, startText, endText ] = selection.split( '|' );
		const start = Number( startText );
		const end = Number( endText );
		const { text } = create( { html: value || '' } );

		const { start: previousStart, end: previousEnd } = previous.current;
		let nextStart;
		let nextEnd;
		if ( start === end ) {
			// a caret: an arrow key steps over the tag, a click goes to its nearest edge
			const isStep =
				previousStart !== undefined &&
				previousStart === previousEnd &&
				1 === Math.abs( previousStart - start );
			nextStart = nextEnd = snapOffset(
				text,
				start,
				isStep ? previousStart : undefined,
				'nearest'
			);
		} else {
			// a selection extended from one end ( shift + an arrow ): that end goes the way it moved; a new selection
			// takes in the whole tags it cuts
			const isExtended = previousStart === start || previousEnd === end;
			nextStart = snapOffset(
				text,
				start,
				isExtended ? previousStart : undefined,
				'start'
			);
			nextEnd = snapOffset(
				text,
				end,
				isExtended ? previousEnd : undefined,
				'end'
			);
			if ( nextStart > nextEnd ) {
				nextStart = nextEnd;
			}
		}

		previous.current = { start: nextStart, end: nextEnd };
		if ( nextStart !== start || nextEnd !== end ) {
			registry
				.dispatch( blockEditorStore )
				.selectionChange( clientId, identifier, nextStart, nextEnd );
		}
	}, [ identifier, registry, selection, value ] );
};

/**
 * Typing "{" in the field lists the tags, like the @ mentions.
 *
 * @param {Array<{label: string, value: string}>} tags The tags of the field.
 * @return {Array|undefined} The autocompleters of the rich text.
 */
export const useTagsCompleters = ( tags ) =>
	useMemo( () => {
		if ( ! tags?.length ) {
			return undefined;
		}

		return [
			{
				name: 'kubio-tags',
				triggerPrefix: '{',
				options: tags,
				isDebounced: false,
				getOptionKeywords: ( tag ) => [ tag.label, tag.value ],
				getOptionLabel: ( tag ) => (
					<span className="kubio-rich-text-tags__option">
						<span>{ tag.label }</span>
						<code>{ tag.value }</code>
					</span>
				),
				getOptionCompletion: ( tag ) => tag.value,
			},
		];
	}, [ tags ] );

/**
 * The Tags menu of a field: inserts a tag at the caret ( the selection of the field in the block editor store ), at
 * the end when the field had no caret.
 *
 * @param {Object}   props
 * @param {Array}    props.tags       The tags: { label, value }.
 * @param {string}   props.value      The field value ( html ).
 * @param {Function} props.onChange   Sets the field value.
 * @param {string}   props.identifier The rich text identifier of the field.
 */
export const TagsMenu = ( { tags, value, onChange, identifier } ) => {
	const registry = useRegistry();

	const insertTag = useCallback(
		( tag ) => {
			const record = create( { html: value || '' } );
			const { getSelectionStart, getSelectionEnd } =
				registry.select( blockEditorStore );
			const start = getSelectionStart();
			const end = getSelectionEnd();
			const inField =
				start?.attributeKey === identifier &&
				start?.offset !== undefined &&
				end?.offset !== undefined;
			const from = inField
				? Math.min( start.offset, end.offset )
				: record.text.length;
			const to = inField
				? Math.max( start.offset, end.offset )
				: record.text.length;

			// a space before the tag when it would stick to the text before it
			const before = record.text.charAt( from - 1 );
			const text =
				from > 0 && ! /\s/.test( before )
					? ` ${ tag.value }`
					: tag.value;

			onChange(
				toHTMLString( { value: insert( record, text, from, to ) } )
			);
		},
		[ identifier, onChange, registry, value ]
	);

	const buttonRef = useRef();
	const popoverRef = useRef();

	// a kubio popover: opened from a toolbar popover it renders above it ( a nested popup has its own slot )
	return (
		<>
			<Button
				ref={ buttonRef }
				className="kubio-rich-text-tags__toggle"
				size="small"
				// keep the caret of the field: a click on the toggle would move the focus first
				onMouseDown={ ( event ) => event.preventDefault() }
			>
				{ __( 'Tags', 'kubio' ) }
			</Button>
			<KubioPopover
				ref={ popoverRef }
				buttonRef={ buttonRef }
				anchorRef={ buttonRef }
				size="auto"
				className="kubio-rich-text-tags__popover"
				placement="bottom-end"
			>
				<div
					className="kubio-rich-text-tags__list"
					role="menu"
					aria-label={
						// translators: button that opens the list of dynamic tags ( placeholders replaced by site data ) to insert in the text, not a post tag or an HTML tag
						__( 'Insert a tag', 'kubio' )
					}
				>
					{ tags.map( ( tag ) => (
						<Button
							key={ tag.value }
							role="menuitem"
							className="kubio-rich-text-tags__item"
							onMouseDown={ ( event ) => event.preventDefault() }
							onClick={ () => {
								insertTag( tag );
								popoverRef.current?.close?.();
							} }
						>
							<span>{ tag.label }</span>
							<code>{ tag.value }</code>
						</Button>
					) ) }
				</div>
			</KubioPopover>
		</>
	);
};
