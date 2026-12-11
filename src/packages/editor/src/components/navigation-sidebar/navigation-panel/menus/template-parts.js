import { store as coreStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { useCallback, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { groupBy, map } from 'lodash';
import { NestedSidebar, NestedSidebarLink } from '../../../nested-sidebar';
import {
	MENU_ROOT,
	MENU_TEMPLATE_PARTS,
	TEMPLATE_PARTS_SUB_MENUS,
} from '../constants';
import SearchResults from '../search-results';
import { SitePanelItem, SitePanelList } from '../site-panel-list';
import TemplateNavigationItem from '../template-navigation-item';

// the template parts screens of the Site panel: the list ( search, the areas ), a screen per area
export default function TemplatePartsScreens() {
	const [ search, setSearch ] = useState( '' );
	const onSearch = useCallback( ( value ) => setSearch( value ), [] );

	const { isLoading, templateParts, templatePartsByArea } = useSelect(
		( select ) => {
			const templatePartRecords = select( coreStore ).getEntityRecords(
				'postType',
				'wp_template_part'
			);

			const _templateParts = templatePartRecords || [];
			// const _templatePartsByArea = groupBy(_templateParts, 'area');

			const _templatePartsByArea = groupBy(
				_templateParts.map( ( item ) => ( {
					...item,
					area: item.area || 'uncategorized',
				} ) ),
				'area'
			);
			return {
				isLoading: templatePartRecords === null,
				templateParts: _templateParts,
				templatePartsByArea: _templatePartsByArea,
			};
		},
		[]
	);

	return (
		<>
			<NestedSidebar
				name={ MENU_TEMPLATE_PARTS }
				parent={ MENU_ROOT }
				title={ __( 'Template Parts', 'kubio' ) }
			>
				<SitePanelList
					title={ __( 'Template Parts', 'kubio' ) }
					onSearch={ onSearch }
					search={ search }
				>
					{ search && (
						<SearchResults
							items={ templateParts }
							search={ search }
						/>
					) }

					{ ! search &&
						TEMPLATE_PARTS_SUB_MENUS.map(
							( { area, title, menu } ) =>
								!! templatePartsByArea[ area ]?.length && (
									<li key={ menu }>
										<NestedSidebarLink
											name={ menu }
											label={ title }
										/>
									</li>
								)
						) }

					{ ! search && isLoading && (
						<SitePanelItem text={ __( 'Loading…', 'kubio' ) } />
					) }
				</SitePanelList>
			</NestedSidebar>

			{ TEMPLATE_PARTS_SUB_MENUS.map( ( { area, menu, title } ) => (
				<NestedSidebar
					key={ menu }
					name={ menu }
					parent={ MENU_TEMPLATE_PARTS }
					title={ title }
				>
					<SitePanelList title={ title }>
						{ map(
							templatePartsByArea[ area ],
							( templatePart ) => (
								<TemplateNavigationItem
									item={ templatePart }
									key={ `wp_template_part-${ templatePart.id }` }
								/>
							)
						) }
					</SitePanelList>
				</NestedSidebar>
			) ) }
		</>
	);
}
