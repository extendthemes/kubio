import {
	GutentagSelectControl as SelectControl,
	RangeControl,
	SeparatorHorizontalLine,
	TinyMCEControl,
	ToggleControl,
	KubioPanelBody,
	InputControl,
} from '@kubio/controls';
import { useDeepMemo } from '@kubio/core';
import {
	FormTokenField,
	PanelBody,
	QueryControls,
} from '@wordpress/components';
import { compose } from '@wordpress/compose';
import { useSelect, withDispatch, withSelect } from '@wordpress/data';
import { useCallback, useEffect, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { cloneDeep, debounce, find } from 'lodash';
import NamesOfBlocks from '../../blocks-list';
import { MAX_FETCHED_TERMS } from '../blocks/query/constants';
import { getTermsInfo } from '../blocks/query/utils';
import { addProTagToItem, sortItemsByPro, AvailableInPro } from '@kubio/pro';

const stickyOptions = [
	{ label: __( 'Include', 'kubio' ), value: '' },
	{ label: __( 'Exclude', 'kubio' ), value: 'exclude' },
	{ label: __( 'Only', 'kubio' ), value: 'only' },
];

const NotFoundTinyMCESettings = {
	toolbar1: 'bold,italic,link,kubioTags',
	onSetup: ( editor ) => {
		editor.addButton( 'kubioTags', {
			text: __( 'Tags', 'kubio' ),
			type: 'menubutton',
			menu: [
				{
					text: __( 'Post name', 'kubio' ),
					onclick() {
						editor.insertContent( '{post_title}' );
					},
				},
			],
		} );
	},
};

const PostsFilteringComponent = ( {
	queryAttributes,
	setQueryAttributes,
	masonryValue,
	updateMasonryValue,
	notFoundMessage,
	updateNotFoundMessage,
} ) => {
	const { useMainQuery = false, query = {} } = queryAttributes || {};
	const {
		order,
		orderBy,
		postType = 'post',
		sticky,
		author: selectedAuthorId,
		perPage,
		tagIds = [],
		categoryIds = [],
		search,
	} = query;

	const setQuery = ( nextValue ) => {
		const nextQuery = {
			...query,
			...nextValue,
		};

		setQueryAttributes( {
			query: nextQuery,
		} );
	};

	const { categories, tags, postTypes, authorList } = useSelect(
		( select ) => {
			const { getEntityRecords, getPostTypes } = select( 'core' );
			const termsQuery = { per_page: MAX_FETCHED_TERMS };
			const _categories = getEntityRecords(
				'taxonomy',
				'category',
				termsQuery
			);
			const _tags = getEntityRecords(
				'taxonomy',
				'post_tag',
				termsQuery
			);
			const excludedPostTypes = [ 'attachment' ];
			const filteredPostTypes = getPostTypes( { per_page: -1 } )?.filter(
				( { viewable, slug } ) =>
					viewable && ! excludedPostTypes.includes( slug )
			);
			return {
				categories: getTermsInfo( _categories ),
				tags: getTermsInfo( _tags ),
				authorList: getEntityRecords( 'root', 'user', {
					per_page: -1,
				} ),
				postTypes: filteredPostTypes,
			};
		},
		[]
	);

	const [ showCategories, setShowCategories ] = useState( true );
	const [ showTags, setShowTags ] = useState( true );
	const [ showSticky, setShowSticky ] = useState( postType === 'post' );

	const postTypesTaxonomiesMap = useDeepMemo( () => {
		if ( ! postTypes?.length ) return;
		return postTypes.reduce( ( accumulator, type ) => {
			accumulator[ type.slug ] = type.taxonomies;
			return accumulator;
		}, {} );
	}, [ postTypes ] );

	useEffect( () => {
		if ( ! postTypesTaxonomiesMap ) return;
		const postTypeTaxonomies = postTypesTaxonomiesMap[ postType ];
		setShowCategories( postTypeTaxonomies.includes( 'category' ) );
		setShowTags( postTypeTaxonomies.includes( 'post_tag' ) );
	}, [ postType, postTypesTaxonomiesMap ] );

	useEffect( () => {
		setShowSticky( postType === 'post' );
	}, [ postType ] );

	const onTermsChange = ( terms, queryProperty ) => ( newTermValues ) => {
		const termIds = newTermValues.reduce( ( accumulator, termValue ) => {
			const termId = termValue?.id || terms.mapByName[ termValue ]?.id;
			if ( termId ) accumulator.push( termId );
			return accumulator;
		}, [] );
		setQuery( { [ queryProperty ]: termIds } );
	};
	const onCategoriesChange = onTermsChange( categories, 'categoryIds' );
	const onTagsChange = onTermsChange( tags, 'tagIds' );

	const postTypesSelectOptions = useDeepMemo( () => {
		let postTypesTmp = ( postTypes || [] ).map( ( { labels, slug } ) => {
			let item = {
				label: labels.singular_name,
				value: slug,
			};

			if ( 'post' !== slug ) {
				item = addProTagToItem( item );
			}

			return item;
		} );
		postTypesTmp = sortItemsByPro( postTypesTmp );

		return postTypesTmp;
	}, [ postTypes ] );

	const onPostTypeChange = ( newValue ) => {
		const nextQuery = { postType: newValue };
		if ( ! postTypesTaxonomiesMap[ newValue ].includes( 'category' ) ) {
			nextQuery.categoryIds = [];
		}
		if ( ! postTypesTaxonomiesMap[ newValue ].includes( 'post_tag' ) ) {
			nextQuery.tagIds = [];
		}
		if ( newValue !== 'post' ) {
			nextQuery.sticky = '';
		}
		setQuery( nextQuery );
	};

	const [ querySearch, setQuerySearch ] = useState( search );

	const onChangeDebounced = useCallback(
		debounce( () => {
			if ( search !== querySearch ) {
				setQuery( { search: querySearch } );
			}
		}, 500 ),
		[ querySearch ]
	);
	useEffect( () => {
		onChangeDebounced();
		return onChangeDebounced.cancel;
	}, [ querySearch, onChangeDebounced ] );

	const freePostFilteringControls = (
		<>
			<RangeControl
				label={ __( 'Number of items', 'kubio' ) }
				min={ 1 }
				max={ 20 }
				step={ 1 }
				debounceValue={ 400 }
				onChange={ ( value ) => {
					setQuery( { perPage: +value ?? -1 } );
				} }
				value={ perPage }
			/>
			<div className={ 'kubio-query-control--inline' }>
				<QueryControls
					{ ...{ order, orderBy } }
					onOrderChange={ ( value ) => setQuery( { order: value } ) }
					onOrderByChange={ ( value ) =>
						setQuery( { orderBy: value } )
					}
				/>
			</div>
		</>
	);

	let PostFilteringControls = {};
	PostFilteringControls = (
		<>
			{ freePostFilteringControls }
			<AvailableInPro
				displayModal={ false }
				urlAtgs={ {
					source: 'posts',
					content: 'filtering',
				} }
			/>
		</>
	);

	return (
		<>
			<PanelBody
				title={ __( 'Posts list settings', 'kubio' ) }
				className={ 'kubio-section-post-list-panel' }
			>
				<ToggleControl
					label={ __( 'Display as a masonry grid', 'kubio' ) }
					value={ masonryValue }
					onChange={ updateMasonryValue }
				/>

				<ToggleControl
					label={ __( 'Enable post filtering', 'kubio' ) }
					value={ ! useMainQuery }
					onChange={ ( value ) =>
						setQueryAttributes( { useMainQuery: ! value } )
					}
				/>

				{ useMainQuery && (
					<>
						<SeparatorHorizontalLine />
						<TinyMCEControl
							label={ __( 'No posts found text', 'kubio' ) }
							value={ notFoundMessage }
							onChange={ updateNotFoundMessage }
							editorSettings={ NotFoundTinyMCESettings }
						/>
					</>
				) }
			</PanelBody>

			{ ! useMainQuery && (
				<KubioPanelBody
					title={ __( 'Posts filtering', 'kubio' ) }
					className={ 'kubio-section-posts-filtering' }
				>
					<SelectControl
						options={ postTypesSelectOptions }
						value={ postType }
						label={ __( 'Post type', 'kubio' ) }
						onChange={ onPostTypeChange }
					/>
					{ PostFilteringControls }
				</KubioPanelBody>
			) }
		</>
	);
};

const PostsFiltering = compose(
	withSelect(
		(
			select,
			{ clientId: currentBlockClientId, name: currentBlockName }
		) => {
			const { getBlock, getBlockParents, getBlocks } =
				select( 'core/block-editor' );

			let queryBlock = getBlock( currentBlockClientId );

			if ( currentBlockName !== NamesOfBlocks.QUERY ) {
				queryBlock = getBlockParents( currentBlockClientId )
					.map( ( parentId ) => getBlock( parentId ) )
					.filter(
						( parent ) => parent?.name === NamesOfBlocks.QUERY
					)
					.pop();
			}

			const { attributes: queryAttributes = {} } = queryBlock || {};

			const queryBlockClientId = queryBlock?.clientId;

			const loopBlock = find( getBlocks( queryBlockClientId ), {
				name: NamesOfBlocks.LOOP,
			} );

			return {
				queryAttributes,
				masonryValue: loopBlock?.attributes?.masonry || false,
				notFoundMessage:
					loopBlock?.attributes?.notFound ??
					__( 'No {post_title} found!', 'kubio' ),
				queryBlockClientId,
				loopBlockClientId: loopBlock?.clientId,
			};
		}
	),
	withDispatch( ( dispatch, { queryBlockClientId, loopBlockClientId } ) => {
		const { updateBlockAttributes, __unstableMarkLastChangeAsPersistent } =
			dispatch( 'core/block-editor' );

		const setQueryAttributes = ( nextValue ) => {
			const nextQuery = cloneDeep( nextValue );
			updateBlockAttributes( queryBlockClientId, nextQuery );
			__unstableMarkLastChangeAsPersistent();
		};

		const updateMasonryValue = ( nextValue ) =>
			updateBlockAttributes( loopBlockClientId, {
				masonry: nextValue,
			} );

		const updateNotFoundMessage = ( nextValue ) =>
			updateBlockAttributes( loopBlockClientId, {
				notFound: nextValue,
			} );

		return {
			setQueryAttributes,
			updateMasonryValue,
			updateNotFoundMessage,
		};
	} )
)( PostsFilteringComponent );

export { PostsFiltering };
