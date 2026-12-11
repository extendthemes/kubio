import { GutentagSelectControl } from '@kubio/controls';
import { ucwords } from '@kubio/utils';
import { Button, SearchControl, Spinner } from '@wordpress/components';
import { check, closeSmall, Icon, plus } from '@wordpress/icons';
import { store as coreStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { useMemo, useState } from '@wordpress/element';
import { decodeEntities } from '@wordpress/html-entities';
import { __ } from '@wordpress/i18n';
import { useDebounce } from '@wordpress/compose';
import classnames from 'classnames';
import { useCurrentPageURL } from '../../../../../../hooks/use-current-page-url';

const PER_PAGE = 20;
const EMPTY = [];

// the page's own sections, as the Add to menu toggle of the page structure links them ( a custom link to the anchor )
export const SECTIONS_GROUP = 'kubio-page-sections';

const NO_SECTIONS = { sections: EMPTY, pageURL: '' };

const sectionURL = ( pageURL, anchor ) => `${ pageURL }/#${ anchor }`;

// the links a section can already have in the menu ( the toggle's two forms )
export const isSectionLink = ( url, pageURL, anchor ) =>
	url === sectionURL( pageURL, anchor ) || url === `${ pageURL }#${ anchor }`;

/**
 * The content sections of the page being edited that have an anchor, as menu items.
 *
 * @param {boolean} active only read the blocks while the Page sections type is picked
 * @return {{ sections: Array<Object>, pageURL: string }} the items and the page's link
 */
const usePageSections = ( active ) => {
	const pageURL = useCurrentPageURL();
	return useSelect(
		( select ) => {
			if ( ! active ) {
				return NO_SECTIONS;
			}
			const { getBlocksByName, getBlocks } =
				select( 'core/block-editor' );
			const [ contentId ] = getBlocksByName( 'core/post-content' );
			const sections = ( contentId ? getBlocks( contentId ) : EMPTY )
				.filter( ( block ) => block.attributes?.anchor )
				.map( ( block ) => ( {
					key: block.clientId,
					anchor: block.attributes.anchor,
					item: {
						type: 'custom',
						label: ucwords(
							block.attributes?.attrs?.name ||
								__( 'Section', 'kubio' )
						),
						url: sectionURL( pageURL, block.attributes.anchor ),
						target: '',
					},
				} ) );
			return { sections, pageURL };
		},
		[ active, pageURL ]
	);
};

/**
 * A menu item for a record, the shape a link picked in the item's search gives ( useTransformLinkControlValue ).
 *
 * @param {string} kind
 * @param {string} name
 * @param {Object} record
 * @return {Object} The item, without id / parent / order ( added when it goes in the menu ).
 */
const recordToItem = ( kind, name, record ) => {
	const isTaxonomy = kind === 'taxonomy';
	const label = decodeEntities(
		( isTaxonomy ? record.name : record.title?.rendered ) || ''
	);
	return {
		type: isTaxonomy ? 'taxonomy' : 'post_type',
		object: name,
		objectId: record.id,
		label: label || __( '(no title)', 'kubio' ),
		url: record.link,
		target: '',
	};
};

/**
 * The From site tab of the add item popover: a search, the type on its right ( Pages first, then the post types and
 * taxonomies shown in nav menus ) and the records, the latest first, as Appearance › Menus has them. A click on one
 * adds it to the menu at once ( the user, 2026-12-02: one by one, no checkboxes ); the ones already in the menu show a
 * check, and a click on them takes them out.
 *
 * @param {Object}                 props
 * @param {Array<Object>}          props.groups     { key, kind: 'postType' | 'taxonomy', title } per type
 * @param {Set<string>}            props.inMenu     `${ object }/${ objectId }` of the menu's items
 * @param {Array<string>}          props.inMenuUrls the urls of the menu's custom links ( the sections in it )
 * @param {(item: Object) => void} props.onAdd      adds the item
 * @param {(item: Object) => void} props.onRemove   takes the entry out of the menu
 */
const AddItemList = ( { groups, inMenu, inMenuUrls, onAdd, onRemove } ) => {
	const [ type, setType ] = useState( 'page' );
	const group =
		groups.find( ( { key } ) => key === type ) || groups[ 0 ] || {};
	const { kind = 'postType', key: name = 'page' } = group;
	const isSections = kind === 'sections';
	const typeOptions = useMemo(
		() =>
			groups.map( ( { key, title } ) => ( {
				value: key,
				label: title,
			} ) ),
		[ groups ]
	);

	const [ search, setSearch ] = useState( '' );
	const [ query, setQuery ] = useState( '' );
	const updateQuery = useDebounce( setQuery, 300 );

	const isTaxonomy = kind === 'taxonomy';
	const params = useMemo( () => {
		const next = { per_page: PER_PAGE, context: 'view' };
		if ( query ) {
			next.search = query;
		}
		if ( isTaxonomy ) {
			next.hide_empty = false;
			if ( ! query ) {
				next.orderby = 'count';
				next.order = 'desc';
			}
		} else {
			next.status = 'publish';
			next.orderby = query ? 'relevance' : 'date';
			next.order = 'desc';
		}
		return next;
	}, [ query, isTaxonomy ] );

	const { sections, pageURL } = usePageSections( isSections );

	const { records, isLoading } = useSelect(
		( select ) => {
			if ( isSections ) {
				return { records: EMPTY, isLoading: false };
			}
			const { getEntityRecords, hasFinishedResolution } =
				select( coreStore );
			const args = [ kind, name, params ];
			return {
				records: getEntityRecords( ...args ) || EMPTY,
				isLoading: ! hasFinishedResolution( 'getEntityRecords', args ),
			};
		},
		[ kind, name, params, isSections ]
	);

	// one list for both: the records of a type, or the page's sections ( filtered here, there is no request )
	const entries = useMemo( () => {
		if ( isSections ) {
			const needle = query.trim().toLowerCase();
			return sections
				.filter(
					( { item } ) =>
						! needle || item.label.toLowerCase().includes( needle )
				)
				.map( ( { key, anchor, item } ) => ( {
					key,
					item,
					added: inMenuUrls.some( ( url ) =>
						isSectionLink( url, pageURL, anchor )
					),
				} ) );
		}
		return records.map( ( record ) => ( {
			key: record.id,
			item: recordToItem( kind, name, record ),
			added: inMenu.has( `${ name }/${ record.id }` ),
		} ) );
	}, [
		isSections,
		sections,
		query,
		pageURL,
		inMenuUrls,
		records,
		kind,
		name,
		inMenu,
	] );

	return (
		<div className="kubio-menu-add-list">
			<div className="kubio-menu-add-list__filters">
				<SearchControl
					__nextHasNoMarginBottom
					size="compact"
					value={ search }
					onChange={ ( next ) => {
						setSearch( next );
						updateQuery( next );
					} }
					placeholder={ __( 'Search', 'kubio' ) }
				/>
				<GutentagSelectControl
					className="kubio-menu-add-list__type"
					value={ name }
					options={ typeOptions }
					onChange={ setType }
				/>
			</div>
			<div className="kubio-menu-add-list__list">
				{ isLoading && ! entries.length && <Spinner /> }
				{ ! isLoading && ! entries.length && (
					<p className="kubio-menu-add-list__empty">
						{ __( 'No results.', 'kubio' ) }
					</p>
				) }
				{ entries.map( ( { key, item, added } ) => {
					return (
						<Button
							key={ key }
							className={ classnames(
								'kubio-menu-add-list__item',
								{ 'is-added': added }
							) }
							label={
								added
									? __( 'Remove from menu', 'kubio' )
									: __( 'Add to menu', 'kubio' )
							}
							showTooltip={ false }
							// a click again takes it out, never a second copy ( user, 2026-12-02 )
							onClick={ () =>
								added ? onRemove( item ) : onAdd( item )
							}
						>
							<span className="kubio-menu-add-list__label">
								{ item.label }
							</span>
							{ /* in the menu: a check, a × on hover ( the click removes it ); else a + on hover */ }
							{ added ? (
								<>
									<Icon
										className="kubio-menu-add-list__check"
										icon={ check }
									/>
									<Icon
										className="kubio-menu-add-list__remove"
										icon={ closeSmall }
									/>
								</>
							) : (
								<Icon
									className="kubio-menu-add-list__plus"
									icon={ plus }
								/>
							) }
						</Button>
					);
				} ) }
			</div>
		</div>
	);
};

export { AddItemList };
