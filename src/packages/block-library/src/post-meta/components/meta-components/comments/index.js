import { BaseMeta } from '../base-meta';
import _ from 'lodash';

const Comments = ( props ) => {
	const comments = _.get( props, 'metaContent.comments', [] );
	const commentsNumber = comments ? comments.length : '';
	return <BaseMeta { ...props }>{ commentsNumber }</BaseMeta>;
};

export { Comments };
