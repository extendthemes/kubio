import { useSelect } from '@wordpress/data';
import { DEFAULTS_POSTS_PER_PAGE } from '../blocks/query/constants';

/**
 * The number of posts a query block without its own perPage shows: the site's posts per page ( the PHP render uses
 * the same option, QueryLoopBase::queryDefault ).
 *
 * @return {number} The posts per page.
 */
const usePostsPerPage = () =>
	useSelect(
		( select ) =>
			+select( 'core/block-editor' ).getSettings().postsPerPage ||
			DEFAULTS_POSTS_PER_PAGE,
		[]
	);

export { usePostsPerPage };
