import _ from 'lodash';

import { ContentMetas as Metas } from '@kubio/admin-panel';
const commonProperties = {
	isPublic: true,
	component: 'kubio/header',
	isGutentagPattern: true,
	category: 'Inner Headers',
	categorySlug: 'kubio-header/inner-headers',
	type: 'template',
	collections: [ 'aaa' ],
	meta: [ Metas.IS_FREE ],
	filters: {
		onlyInner: true,
	},
	fromColibri: true,
};

let innerHeaders = [];
innerHeaders = innerHeaders.map( ( header ) => {
	return _.merge( {}, commonProperties, header );
} );

export { innerHeaders };
