import { funnelIcon, layoutIcon } from '@kubio/icons';
import {
	ToolbarBackgroundControl,
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
	SeparatorHorizontalLine,
	ToggleControl,
	ToggleGroupWithPath,
	UIUtils,
} from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import { ProMoreOptions } from '@kubio/pro';
import { get } from 'lodash';
import { compose } from '@wordpress/compose';
// The Style tab of the posts list is the row's ( row/inspector/style ), so the
// background popover uses the row's container too, for the same background types.
import { elementsByName, StylesEnum } from '../../../../row/elements';
import {
	NotFoundTextControl,
	withQueryBlockData,
	withQueryBlockActions,
	withPostsFilteringData,
	PostFilteringControls,
} from '../../../inspector/content';

export const Toolbar = compose(
	toolbarFactory,
	withQueryBlockData,
	withQueryBlockActions,
	withPostsFilteringData
)( ( { dataHelper, ...restProps } ) => {
	const {
		masonryValue,
		notFoundMessage,
		updateMasonryValue,
		updateNotFoundMessage,
		queryAttributes,
		setQueryAttributes,
		query,
		setQuery,
		categories,
		tags,
		authorList,
		showCategories,
		showTags,
		showSticky,
		onCategoriesChange,
		onTagsChange,
		querySearch,
		setQuerySearch,
	} = restProps;
	const { useMainQuery } = queryAttributes;
	const {
		order,
		orderBy,
		sticky,
		author: selectedAuthorId,
		perPage,
		tagIds = [],
		categoryIds = [],
	} = query;

	const styledElement = get( elementsByName, StylesEnum.CONTAINER );

	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ToolbarPopover
					label={ __( 'Layout', 'kubio' ) }
					icon={ layoutIcon }
				>
					<ToggleGroupWithPath
						options={ UIUtils.itemsPerRowOptions }
						label={ __( 'Columns per row', 'kubio' ) }
						type="prop"
						path="layout.itemsPerRow"
						media={ 'current' }
					/>
					<ToggleControl
						label={ __( 'Display as a masonry grid', 'kubio' ) }
						value={ masonryValue }
						onChange={ updateMasonryValue }
					/>
					{ useMainQuery && (
						<NotFoundTextControl
							value={ notFoundMessage }
							onChange={ updateNotFoundMessage }
						/>
					) }
				</ToolbarPopover>
			</ToolbarRegion>
			<ToolbarRegion name="content">
				<ToolbarPopover
					label={ __( 'Filter', 'kubio' ) }
					icon={ funnelIcon }
				>
					<ToggleControl
						label={ __( 'Enable post filtering', 'kubio' ) }
						value={ ! useMainQuery }
						onChange={ ( value ) =>
							setQueryAttributes( { useMainQuery: ! value } )
						}
					/>
					{ ! useMainQuery && (
						<>
							<SeparatorHorizontalLine />
							<PostFilteringControls
								perPage={ perPage }
								setQuery={ setQuery }
								order={ order }
								orderBy={ orderBy }
								showSticky={ showSticky }
								sticky={ sticky }
								showCategories={ showCategories }
								categories={ categories }
								categoryIds={ categoryIds }
								onCategoriesChange={ onCategoriesChange }
								showTags={ showTags }
								tags={ tags }
								tagIds={ tagIds }
								onTagsChange={ onTagsChange }
								selectedAuthorId={ selectedAuthorId }
								authorList={ authorList }
								querySearch={ querySearch }
								setQuerySearch={ setQuerySearch }
							/>
						</>
					) }
				</ToolbarPopover>
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<ToolbarBackgroundControl
					dataHelper={ dataHelper }
					styledElement={ styledElement }
					footer={
						<ProMoreOptions
							label={ __(
								'More background options available in PRO',
								'kubio'
							) }
							urlArgs={ {
								source: 'background',
								content: 'posts-list-toolbar',
							} }
						/>
					}
				/>
			</ToolbarRegion>
		</>
	);
} );
