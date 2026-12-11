import { STORE_KEY } from '@kubio/constants';
import { UpgradeToPro } from '@kubio/pro';
import { useDispatch, useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import classNames from 'classnames';
import {
	NestedSidebar,
	NestedSidebarHeaderAction,
	NestedSidebarRoot,
	ROOT_SIDEBAR,
} from '../../nested-sidebar';
import { BlogImportArea } from './blog-import';
import DiscussionPanel from './page-settings/discussion-panel';
import FeaturedImage from './page-settings/featured-image';
import PageAttributes from './page-settings/page-attributes';
import PostExcerpt from './page-settings/post-excerpt';
import PostLink from './page-settings/post-link';
import PostTaxonomies from './page-settings/post-taxonomies';
import QueryLayout from './page-settings/query-layout';
import TemplatePanel from './page-settings/template';
import SectionsList from './sections-list';
import { BLOCKS_LIST_VIEW } from '../constants';

import {
	store as blockEditorStore,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__experimentalListView as ListView,
} from '@wordpress/block-editor';
import { cog, listView } from '@wordpress/icons';

const supportedPostTypes = [ 'page', 'post' ];

const upgradeUrlArgs = { source: 'sidebar', content: 'pro-upgrade' };

export const NavigationStructurePanel = ( { hidden = false, name } ) => {
	const { supportsPageSettings, isInnerPage, isWooPage } = useSelect(
		( select ) => {
			const { getCurrentPostType, getIsInnerPage, getIsWooCommercePage } =
				select( STORE_KEY );
			const postType = getCurrentPostType();

			return {
				supportsPageSettings: supportedPostTypes.includes( postType ),
				isInnerPage: getIsInnerPage(),
				isWooPage: getIsWooCommercePage(),
			};
		},
		[]
	);

	const showTemplate = isInnerPage && ! isWooPage;

	const { clearSelectedBlock, selectBlock } = useDispatch( blockEditorStore );
	async function selectEditorBlock( clientId ) {
		await clearSelectedBlock();
		selectBlock( clientId, -1 );
	}

	return (
		<div
			// eslint-disable-next-line no-restricted-syntax
			id="kubio-main-sidebar"
			className={ classNames(
				'kubio-sidebar kubio-site-navigation-panel kubio-site-navigation-structure-panel',
				{ 'is-hidden': hidden }
			) }
		>
			<NestedSidebarRoot namespace={ name }>
				<NestedSidebar
					name={ ROOT_SIDEBAR }
					title={ __( 'Page structure', 'kubio' ) }
					actions={
						<>
							{ supportsPageSettings && (
								<NestedSidebarHeaderAction
									name="page-settings"
									icon={ cog }
									label={ __( 'Page Settings', 'kubio' ) }
								/>
							) }
							<NestedSidebarHeaderAction
								name={ BLOCKS_LIST_VIEW }
								icon={ listView }
								label={ __( 'Blocks List View', 'kubio' ) }
							/>
						</>
					}
				>
					<BlogImportArea />
					<SectionsList />
				</NestedSidebar>

				{ supportsPageSettings && (
					<NestedSidebar
						name="page-settings"
						title={ __( 'Page Settings', 'kubio' ) }
						parent={ ROOT_SIDEBAR }
						// the page settings styles ( page-settings/style.scss ) are scoped to it
						className="kubio-page-settings"
					>
						<QueryLayout />
						{ showTemplate && <TemplatePanel /> }
						<PostLink />
						<PostTaxonomies />
						<FeaturedImage />
						<PostExcerpt />
						<DiscussionPanel />
						<PageAttributes />
					</NestedSidebar>
				) }

				<NestedSidebar
					name={ BLOCKS_LIST_VIEW }
					title={ __( 'Blocks List View', 'kubio' ) }
					parent={ ROOT_SIDEBAR }
				>
					<ListView
						onSelect={ selectEditorBlock }
						showNestedBlocks
						__experimentalFeatures
						__experimentalPersistentListViewFeatures
					/>
				</NestedSidebar>

				<UpgradeToPro urlArgs={ upgradeUrlArgs } />
			</NestedSidebarRoot>
		</div>
	);
};
