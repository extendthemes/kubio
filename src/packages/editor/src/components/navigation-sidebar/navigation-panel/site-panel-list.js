import { Button, SearchControl } from '@wordpress/components';
import { useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { search as searchIcon } from '@wordpress/icons';
import classnames from 'classnames';

/**
 * A list of the Site panel ( pages, templates, template parts… ): a Site settings group ( the nested sidebars card )
 * with a title row ( the title, its actions and the search ) and the rows.
 *
 * @param {Object}                    props
 * @param {string}                    props.title     The list title
 * @param {import('react').ReactNode} props.actions   Buttons next to the title ( e.g. new template )
 * @param {import('react').ReactNode} props.before    Content above the title row ( e.g. the new page button )
 * @param {Function}                  props.onSearch  Called with the search text, the search button shows when set
 * @param {string}                    props.search    The search text
 * @param {string}                    props.className Extra class
 * @param {import('react').ReactNode} props.children  The rows ( SitePanelItem, NestedSidebarLink )
 */
export const SitePanelList = ( {
	title,
	actions = null,
	before = null,
	onSearch = null,
	search = '',
	className,
	children,
} ) => {
	const [ isSearching, setIsSearching ] = useState( false );

	const closeSearch = () => {
		onSearch( '' );
		setIsSearching( false );
	};

	return (
		<div
			className={ classnames(
				'kubio-nested-sidebar-group',
				'kubio-site-panel-list',
				className
			) }
		>
			{ before }
			{ isSearching ? (
				<div className="kubio-site-panel-list__search">
					<SearchControl
						__nextHasNoMarginBottom
						value={ search }
						onChange={ onSearch }
						onClose={ closeSearch }
						onKeyDown={ ( event ) => {
							if ( event.key === 'Escape' ) {
								event.stopPropagation();
								closeSearch();
							}
						} }
						placeholder={ sprintf(
							/* translators: %s: the list title, e.g. Pages */
							__( 'Search %s', 'kubio' ),
							title
						) }
						// eslint-disable-next-line jsx-a11y/no-autofocus
						autoFocus
					/>
				</div>
			) : (
				<h3 className="kubio-nested-sidebar-group__title kubio-site-panel-list__title">
					<span>{ title }</span>
					{ ( actions || onSearch ) && (
						<span className="kubio-nested-sidebar-group__actions">
							{ actions }
							{ onSearch && (
								<Button
									size="small"
									variant="tertiary"
									icon={ searchIcon }
									label={ sprintf(
										/* translators: %s: the list title, e.g. Pages */
										__( 'Search in %s', 'kubio' ),
										title
									) }
									onClick={ () => setIsSearching( true ) }
								/>
							) }
						</span>
					) }
				</h3>
			) }
			<ul className="kubio-site-panel-list__items">{ children }</ul>
		</div>
	);
};

/**
 * A row of a Site panel list: its own content ( a button, an item with actions ), or a text ( Loading… ).
 *
 * @param {Object}                    props
 * @param {string}                    props.className Extra class ( e.g. the active row )
 * @param {string}                    props.text      A text row, when there are no children
 * @param {import('react').ReactNode} props.children  The row content
 */
export const SitePanelItem = ( { className, text, children } ) => (
	<li className={ classnames( 'kubio-site-panel-list__item', className ) }>
		{ children || (
			<div className="kubio-site-panel-list__text">{ text }</div>
		) }
	</li>
);
