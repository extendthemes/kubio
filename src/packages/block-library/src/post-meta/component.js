import { useDeepMemo, withColibriData, withStyledElements } from '@kubio/core';
import { compose } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import _ from 'lodash';
import { Author, Comments, Date, Time } from './components/meta-components';

const metaComponentsMapper = {
	date: Date,
	author: Author,
	time: Time,
	comments: Comments,
};
const Component = ( { StyledElements, attributes, context, computed } ) => {
	const { activeMetaArray, showIcons, separator, dateFormat } = computed;
	const { postType, postId } = context;

	const activeComponents = activeMetaArray.map( ( { value } ) => value );

	const metaContent = useSelect(
		( select ) => {
			const { getEntityRecords, getEntityRecord, getUser } =
				select( 'core' );
			const post = getEntityRecord( 'postType', postType, postId );
			const authorId = post?.author;
			const dateTime = post?.date_gmt;

			const comments = activeComponents.includes( 'comments' )
				? getEntityRecords( 'root', 'comment', {
						post: postId,
				  } )
				: 0;
			const author =
				authorId && activeComponents.includes( 'author' )
					? getUser( authorId )
					: null;

			return {
				comments,
				author,
				dateTime,
			};
		},
		[ postType, postId, activeComponents ]
	);

	const MetaComponents = useDeepMemo( () => {
		return activeMetaArray.map( ( item, index ) => {
			const MetaComponent = _.get( metaComponentsMapper, item?.value );
			if ( ! MetaComponent ) {
				return <></>;
			}
			const isLast = index === activeMetaArray.length - 1;
			return (
				<MetaComponent
					key={ item?.value }
					showIcons={ showIcons }
					separator={ separator }
					dateFormat={ dateFormat }
					isLast={ isLast }
					metaContent={ metaContent }
					{ ...item }
				/>
			);
		} );
	}, [ activeMetaArray, showIcons, separator, dateFormat, metaContent ] );

	return (
		<StyledElements.MetaDataContainer>
			{ MetaComponents }
		</StyledElements.MetaDataContainer>
	);
};

const stylesMapper = ( { computed } = {} ) => {
	return {};
};

const computed = ( dataHelper, ownProps ) => {
	const meta = dataHelper.getAttribute( 'metadata', [] );
	const activeMetaArray = meta.filter( ( item ) => item.check );
	return {
		activeMetaArray,
		showIcons: dataHelper.getAttribute( 'showIcons' ),
		separator: dataHelper.getAttribute( 'separator' ),
		dateFormat: dataHelper.getAttribute( 'dateFormat' ),
	};
};

const PostMetaDataCompose = compose(
	withColibriData( computed ),
	withStyledElements( stylesMapper )
);

const PostMetaData = PostMetaDataCompose( Component );

export { PostMetaData };
