import { store as coreStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { useCallback, useMemo, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { map } from 'lodash';
import { NestedSidebar, NestedSidebarLink } from '../../../nested-sidebar';
import {
	MENU_ROOT,
	MENU_TEMPLATES,
	MENU_TEMPLATES_ARCHIVES,
	MENU_TEMPLATES_PAGES,
	MENU_TEMPLATES_POSTS,
	MENU_TEMPLATES_SPECIAL,
} from '../constants';
import NewTemplateDropdown from '../new-template-dropdown';
import SearchResults from '../search-results';
import { SitePanelItem, SitePanelList } from '../site-panel-list';
import TemplateNavigationItem from '../template-navigation-item';

// internal templates: the recommendation pages ( the button popups content ) render through it, not a site template
const HIDDEN_TEMPLATE_SLUGS = [ 'single-kubio_recommend_page' ];

const POST_SLUGS = [ 'home', 'single', 'singular' ];
const ARCHIVE_SLUGS = [
	'archive',
	'category',
	'tag',
	'taxonomy',
	'author',
	'date',
];
const SPECIAL_SLUGS = [ '404', 'search', 'index' ];

// the main templates first, the rest by title
const SLUGS_ORDER = [
	'front-page',
	'page',
	'home',
	'single',
	'singular',
	'archive',
	'category',
	'tag',
	'author',
	'date',
	'404',
	'search',
	'index',
];

// one sub menu per kind of template, like the template parts areas
const TEMPLATES_SUB_MENUS = [
	{
		name: 'pages',
		menu: MENU_TEMPLATES_PAGES,
		title: __( 'Pages', 'kubio' ),
	},
	{
		name: 'posts',
		menu: MENU_TEMPLATES_POSTS,
		title: __( 'Posts', 'kubio' ),
	},
	{
		name: 'archives',
		menu: MENU_TEMPLATES_ARCHIVES,
		title: __( 'Archives', 'kubio' ),
	},
	{
		name: 'special',
		menu: MENU_TEMPLATES_SPECIAL,
		title: __( 'Special pages', 'kubio' ),
	},
];

const matchesSlug = ( slug, base ) =>
	slug === base || slug.startsWith( `${ base }-` );

// pages are the rest: front page, page, page-*, the custom templates ( full width, landing page… )
const getTemplateGroup = ( template ) => {
	const slug = template.slug.split( '//' ).pop();

	if ( SPECIAL_SLUGS.some( ( base ) => matchesSlug( slug, base ) ) ) {
		return 'special';
	}

	if ( ARCHIVE_SLUGS.some( ( base ) => matchesSlug( slug, base ) ) ) {
		return 'archives';
	}

	if ( POST_SLUGS.some( ( base ) => matchesSlug( slug, base ) ) ) {
		return 'posts';
	}

	return 'pages';
};

const getOrder = ( template ) => {
	const index = SLUGS_ORDER.indexOf( template.slug );
	return index === -1 ? SLUGS_ORDER.length : index;
};

const getTitle = ( template ) =>
	template.title?.rendered || template.title?.raw || template.slug;

const sortTemplates = ( templates ) =>
	[ ...templates ].sort(
		( a, b ) =>
			getOrder( a ) - getOrder( b ) ||
			getTitle( a ).localeCompare( getTitle( b ) )
	);

// the templates screens of the Site panel: the list ( new, search, the kinds of templates ), a screen per kind
export default function TemplatesScreens() {
	const [ search, setSearch ] = useState( '' );
	const onSearch = useCallback( ( value ) => setSearch( value ), [] );

	const { allTemplates } = useSelect( ( select ) => {
		const { getEntityRecords } = select( coreStore );
		return {
			allTemplates: getEntityRecords( 'postType', 'wp_template', {
				per_page: -1,
			} ),
		};
	}, [] );

	// null while loading ( the Loading… row )
	const templates = useMemo(
		() =>
			allTemplates?.filter(
				( { slug } ) => ! HIDDEN_TEMPLATE_SLUGS.includes( slug )
			) ?? allTemplates,
		[ allTemplates ]
	);

	const templatesByGroup = useMemo( () => {
		const result = {};
		sortTemplates( templates || [] ).forEach( ( template ) => {
			const group = getTemplateGroup( template );
			result[ group ] = [ ...( result[ group ] || [] ), template ];
		} );
		return result;
	}, [ templates ] );

	return (
		<>
			<NestedSidebar
				name={ MENU_TEMPLATES }
				parent={ MENU_ROOT }
				title={ __( 'Templates', 'kubio' ) }
			>
				<SitePanelList
					title={ __( 'Templates', 'kubio' ) }
					actions={ <NewTemplateDropdown /> }
					onSearch={ onSearch }
					search={ search }
				>
					{ search && (
						<SearchResults items={ templates } search={ search } />
					) }

					{ ! search &&
						TEMPLATES_SUB_MENUS.map(
							( { name, menu, title } ) =>
								!! templatesByGroup[ name ]?.length && (
									<li key={ menu }>
										<NestedSidebarLink
											name={ menu }
											label={ title }
										/>
									</li>
								)
						) }

					{ ! search && templates === null && (
						<SitePanelItem text={ __( 'Loading…', 'kubio' ) } />
					) }
				</SitePanelList>
			</NestedSidebar>

			{ TEMPLATES_SUB_MENUS.map( ( { name, menu, title } ) => (
				<NestedSidebar
					key={ menu }
					name={ menu }
					parent={ MENU_TEMPLATES }
					title={ title }
				>
					<SitePanelList title={ title }>
						{ map( templatesByGroup[ name ], ( template ) => (
							<TemplateNavigationItem
								item={ template }
								key={ `wp_template-${ template.id }` }
							/>
						) ) }
					</SitePanelList>
				</NestedSidebar>
			) ) }
		</>
	);
}
