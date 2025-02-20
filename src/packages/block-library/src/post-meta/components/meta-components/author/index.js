import { BaseMeta } from '../base-meta';
import _ from 'lodash';

const Author = ( props ) => {
	const author = _.get( props, 'metaContent.author', {} );
	const authorName = author?.name;
	return <BaseMeta { ...props }>{ authorName }</BaseMeta>;
};

export { Author };
