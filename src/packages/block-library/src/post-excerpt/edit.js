import { BlockPlaceholder } from '@kubio/controls';
import { withPropsChecker } from '@kubio/core';
import { useEntityProp } from '@wordpress/core-data';
import { useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { Text } from '../text/component';
import { Content } from '../text/inspector/content';
import { Style } from '../text/inspector/style';
import AfterTextProperties from './inspector/content/after-text-properties';

function usePostContentExcerpt( wordCount, postId, postType ) {
	// Don't destrcuture items from content here, it can be undefined.
	const [ , , excerpt ] = useEntityProp(
		'postType',
		postType,
		'excerpt',
		postId
	);
	const htmlExcerpt = excerpt?.rendered;

	const [ , , content ] = useEntityProp(
		'postType',
		postType,
		'content',
		postId
	);

	const htmlContent = content?.rendered;

	const html = htmlExcerpt || htmlContent;

	const placeholder = __( 'No post excerpt found', 'kubio' );
	const result = useMemo( () => {
		const el = document.createElement( 'div' );
		el.innerHTML = html;
		// eslint-disable-next-line no-shadow
		const excerpt = el.textContent || el.innerText || placeholder;

		const words = excerpt
			.replace( /\n/gim, ' ' )
			.trim()
			.split( ' ' )
			.filter( Boolean );
		// eslint-disable-next-line no-shadow

		const result = words.slice( 0, wordCount );

		if ( result.length !== words.length ) {
			result.push( '[…]' );
		}

		const output = result.join( ' ' );
		if ( ! output ) {
			return placeholder;
		}
		return output;
	}, [ html, wordCount ] );

	if ( postType === 'page' ) {
		return (
			<BlockPlaceholder
				title={ __(
					'Pages do not support excerpt by default.',
					'kubio'
				) }
				isSmall={ true }
			/>
		);
	}

	return result;
}

function TextEdit( props ) {
	const {
		attributes: { wordCount },
		context: { postId, postType },
	} = props;
	const postContentExcerpt = usePostContentExcerpt(
		wordCount,
		postId,
		postType
	);

	return (
		<>
			<Content
				showLead={ false }
				atEndOfTextProperties={ <AfterTextProperties { ...props } /> }
				title={ __( 'Post summary properties', 'kubio' ) }
			/>

			<Style
				withTextShadow={ false }
				styleTitle={ __( 'Excerpt', 'kubio' ) }
			/>
			<Text { ...props } isDynamic={ true }>
				{ postContentExcerpt }
			</Text>
		</>
	);
}

export default withPropsChecker( TextEdit );
