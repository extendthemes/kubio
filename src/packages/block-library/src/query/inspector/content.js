import {
	GutentagSelectControl as SelectControl,
	RangeControl,
	SeparatorHorizontalLine,
	InlineRichText,
	ToggleControl,
	KubioPanelBody,
	InputControl,
} from '@kubio/controls';
import { linkFormatInlineOnly } from '@kubio/format-library';
import { useDeepMemo } from '@kubio/core';
import { FormTokenField, QueryControls } from '@wordpress/components';
import { compose } from '@wordpress/compose';
import { useSelect, withDispatch, withSelect } from '@wordpress/data';
import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { cloneDeep, debounce, find } from 'lodash';
import NamesOfBlocks from '../../blocks-list';
import { MAX_FETCHED_TERMS } from '../blocks/query/constants';
import { getTermsInfo } from '../blocks/query/utils';
import { usePostsPerPage } from '../hooks/use-posts-per-page';
import { AvailableInPro } from '@kubio/pro';

const TERMS_QUERY = { per_page: MAX_FETCHED_TERMS };
const USERS_QUERY = { per_page: -1 };
// recommendation pages are viewable only for the popup iframes, not content to list
const EXCLUDED_POST_TYPES = [ 'attachment', 'kubio_recommend_page' ];
// a shared empty list: a new [] default on every render made the token fields update in a loop
const EMPTY_IDS = [];

const stickyOptions = [
	{ label: __( 'Include', 'kubio' ), value: '' },
	{ label: __( 'Exclude', 'kubio' ), value: 'exclude' },
	{ label: __( 'Only', 'kubio' ), value: 'only' },
];

// the text when no posts are found: {post_title} is the name of the post type, replaced when the block renders ( PHP )
const NOT_FOUND_TAGS = [
	{ label: __( 'Post name', 'kubio' ), value: '{post_title}' },
];

const NOT_FOUND_FORMATS = [
	...InlineRichText.defaultFormats,
	linkFormatInlineOnly.name,
];

const NotFoundTextControl = ( { value, onChange } ) => (
	<InlineRichText
		label={ __( 'No posts found text', 'kubio' ) }
		value={ value }
		onChange={ onChange }
		allowedFormats={ NOT_FOUND_FORMATS }
		tags={ NOT_FOUND_TAGS }
	/>
);

const withPostsFilteringData = ( WrappedComponent ) => ( props ) => {
	const { queryAttributes, setQueryAttributes } = props;
	const { query = {} } = queryAttributes || {};
	const { postType = 'post', search } = query;

	// the latest query: core QueryControls calls onOrderByChange and onOrderChange one after the other, both must build
	// on the latest value ( not on the query of this render, the second call would undo the first )
	const latestQueryRef = useRef( query );
	latestQueryRef.current = query;
	const setQuery = ( nextValue ) => {
		const nextQuery = {
			...latestQueryRef.current,
			...nextValue,
		};
		latestQueryRef.current = nextQuery;

		setQueryAttributes( {
			query: nextQuery,
		} );
	};

	// the store records are stable, the derived values are memoized ( a fresh object on every select made the token
	// fields reset their state in a loop )
	const { categoryRecords, tagRecords, postTypeRecords, authorList } =
		useSelect( ( select ) => {
			const { getEntityRecords, getPostTypes } = select( 'core' );
			return {
				categoryRecords: getEntityRecords(
					'taxonomy',
					'category',
					TERMS_QUERY
				),
				tagRecords: getEntityRecords(
					'taxonomy',
					'post_tag',
					TERMS_QUERY
				),
				authorList: getEntityRecords( 'root', 'user', USERS_QUERY ),
				postTypeRecords: getPostTypes( USERS_QUERY ),
			};
		}, [] );
	const categories = useMemo(
		() => getTermsInfo( categoryRecords ),
		[ categoryRecords ]
	);
	const tags = useMemo( () => getTermsInfo( tagRecords ), [ tagRecords ] );
	const postTypes = useMemo(
		() =>
			postTypeRecords?.filter(
				( { viewable, slug } ) =>
					viewable && ! EXCLUDED_POST_TYPES.includes( slug )
			),
		[ postTypeRecords ]
	);

	const [ showCategories, setShowCategories ] = useState( true );
	const [ showTags, setShowTags ] = useState( true );
	const [ showSticky, setShowSticky ] = useState( postType === 'post' );

	const postTypesTaxonomiesMap = useDeepMemo( () => {
		if ( ! postTypes?.length ) {
			return;
		}
		return postTypes.reduce( ( accumulator, type ) => {
			accumulator[ type.slug ] = type.taxonomies;
			return accumulator;
		}, {} );
	}, [ postTypes ] );

	useEffect( () => {
		if ( ! postTypesTaxonomiesMap ) {
			return;
		}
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
			if ( termId ) {
				accumulator.push( termId );
			}
			return accumulator;
		}, [] );
		setQuery( { [ queryProperty ]: termIds } );
	};
	const onCategoriesChange = onTermsChange( categories, 'categoryIds' );
	const onTagsChange = onTermsChange( tags, 'tagIds' );

	const postTypesSelectOptions = useDeepMemo(
		() =>
			( postTypes || [] ).map( ( { labels, slug } ) => ( {
				label: labels.singular_name,
				value: slug,
			} ) ),
		[ postTypes ]
	);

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

	return (
		<WrappedComponent
			{ ...props }
			query={ query }
			setQuery={ setQuery }
			categories={ categories }
			tags={ tags }
			postTypes={ postTypes }
			authorList={ authorList }
			showCategories={ showCategories }
			showTags={ showTags }
			showSticky={ showSticky }
			postTypesSelectOptions={ postTypesSelectOptions }
			onPostTypeChange={ onPostTypeChange }
			onCategoriesChange={ onCategoriesChange }
			onTagsChange={ onTagsChange }
			querySearch={ querySearch }
			setQuerySearch={ setQuerySearch }
		/>
	);
};

const withQueryBlockData = withSelect(
	( select, { clientId: currentBlockClientId, name: currentBlockName } ) => {
		const { getBlock, getBlockParents, getBlocks } =
			select( 'core/block-editor' );

		let queryBlock = getBlock( currentBlockClientId );

		if ( currentBlockName !== NamesOfBlocks.QUERY ) {
			queryBlock = getBlockParents( currentBlockClientId )
				.map( ( parentId ) => getBlock( parentId ) )
				.filter( ( parent ) => parent?.name === NamesOfBlocks.QUERY )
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
);

const withQueryBlockActions = withDispatch(
	( dispatch, { queryBlockClientId, loopBlockClientId } ) => {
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
	}
);

const FreePostFilteringControls = ( { perPage, setQuery, order, orderBy } ) => {
	// an empty perPage shows the site's posts per page, the number the block lists
	const postsPerPage = usePostsPerPage();
	return (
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
				value={ perPage || postsPerPage }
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
};

const PostFilteringControls = ( props ) => {
	const {
		perPage,
		setQuery,
		order,
		orderBy,
		showSticky,
		sticky,
		showCategories,
		categories,
		categoryIds,
		onCategoriesChange,
		showTags,
		tags,
		tagIds,
		onTagsChange,
		selectedAuthorId,
		authorList,
		querySearch,
		setQuerySearch,
	} = props;

	const categoryTokens = useMemo(
		() =>
			categoryIds
				.filter( ( id ) => categories?.mapById?.[ id ] )
				.map( ( id ) => ( {
					id,
					value: categories.mapById[ id ].name,
				} ) ),
		[ categoryIds, categories ]
	);
	const tagTokens = useMemo(
		() =>
			tagIds
				.filter( ( id ) => tags?.mapById?.[ id ] )
				.map( ( id ) => ( { id, value: tags.mapById[ id ].name } ) ),
		[ tagIds, tags ]
	);

	const freePostFilteringControls = (
		<FreePostFilteringControls
			perPage={ perPage }
			setQuery={ setQuery }
			order={ order }
			orderBy={ orderBy }
		/>
	);

	let postFilteringControls = null;
	postFilteringControls = (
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

	return postFilteringControls;
};

const PostsFilteringComponent = ( {
	queryAttributes,
	setQueryAttributes,
	masonryValue,
	updateMasonryValue,
	notFoundMessage,
	updateNotFoundMessage,
	query,
	setQuery,
	categories,
	tags,
	authorList,
	showCategories,
	showTags,
	showSticky,
	postTypesSelectOptions,
	onPostTypeChange,
	onCategoriesChange,
	onTagsChange,
	querySearch,
	setQuerySearch,
} ) => {
	const { useMainQuery = false } = queryAttributes || {};
	const {
		order,
		orderBy,
		postType = 'post',
		sticky,
		author: selectedAuthorId,
		perPage,
		tagIds = EMPTY_IDS,
		categoryIds = EMPTY_IDS,
	} = query;

	return (
		<>
			<KubioPanelBody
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
						<NotFoundTextControl
							value={ notFoundMessage }
							onChange={ updateNotFoundMessage }
						/>
					</>
				) }
			</KubioPanelBody>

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
				</KubioPanelBody>
			) }
		</>
	);
};

const PostsFiltering = compose(
	withQueryBlockData,
	withQueryBlockActions,
	withPostsFilteringData
)( PostsFilteringComponent );

export {
	PostsFiltering,
	NotFoundTextControl,
	withQueryBlockData,
	withQueryBlockActions,
	withPostsFilteringData,
	FreePostFilteringControls,
	PostFilteringControls,
};
