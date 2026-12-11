import { withRemoveOnEmptyInnerBlocks } from '@kubio/core';
import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';
import { ContentInspectorControls } from '@kubio/inspectors';
import { compose } from '@wordpress/compose';
import { PostsFiltering } from '../../inspector/content';

const QueryEditComponent = ( props ) => {
	// the block's styleRef on its element ( like the WrapperStyledElement blocks ): the style manager orders the shared
	// rules by the document order of data-kubio-style-ref
	const blockProps = useBlockProps( {
		'data-kubio-style-ref': props.attributes?.kubio?.styleRef,
	} );

	// nothing is written on mount ( it opened the page as edited ): an empty exclude means the current post and an
	// empty perPage the site's posts per page, where the query is read ( use-kubio-loop.js, QueryLoopBase.php ); a
	// block without a queryId paginates with ?query-page ( the pagination blocks )

	return (
		<>
			<ContentInspectorControls>
				<PostsFiltering { ...props } />
			</ContentInspectorControls>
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
