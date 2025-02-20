import { withRemoveOnEmptyInnerBlocks } from '@kubio/core';
import {
	InnerBlocks,
	InspectorControls,
	useBlockProps,
} from '@wordpress/block-editor';
import { compose, useInstanceId } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useEffect } from '@wordpress/element';
import { PostsFiltering } from '../../inspector/content';
import { DEFAULTS_POSTS_PER_PAGE } from './constants';

const QueryEditComponent = ( props ) => {
	const {
		attributes: { queryId, query, useMainQuery },
		context: { postId },
		setAttributes,
	} = props;

	const instanceId = useInstanceId( QueryEditComponent );
	const { postsPerPage } = useSelect( ( select ) => {
		const { getSettings } = select( 'core/block-editor' );
		return {
			postsPerPage:
				+getSettings().postsPerPage || DEFAULTS_POSTS_PER_PAGE,
		};
	}, [] );

	const blockProps = useBlockProps();
	// Changes in query property (which is an object) need to be in the same callback,
	// because updates are batched after the render and changes in different query properties
	// would cause to overide previous wanted changes.
	useEffect( () => {
		const newQuery = {};
		if ( postId && ! query.exclude?.length ) {
			newQuery.exclude = [ postId ];
		}
		if ( ! query.perPage && postsPerPage ) {
			newQuery.perPage = postsPerPage;
		}
		if ( !! Object.keys( newQuery ).length ) {
			updateQuery( newQuery );
		}
	}, [ query.perPage, query.exclude, postId ] );
	// We need this for multi-query block pagination.
	// Query parameters for each block are scoped to their ID.
	useEffect( () => {
		if ( ! queryId && ! useMainQuery ) {
			setAttributes( { queryId: instanceId } );
		}
	}, [ queryId, instanceId ] );
	const updateQuery = ( newQuery ) => {
		setAttributes( { query: { ...query, ...newQuery } } );
	};

	return (
		<>
			<InspectorControls>
				<PostsFiltering { ...props } />
			</InspectorControls>
			<div { ...blockProps }>
				<InnerBlocks renderAppender={ false } />
			</div>
		</>
	);
};

const QueryEdit = compose( withRemoveOnEmptyInnerBlocks() )(
	QueryEditComponent
);

export default QueryEdit;
