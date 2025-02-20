import { BaseMeta } from '../base-meta';
import { useMemo } from '@wordpress/element';
import { phpToMomentFormat } from '../../../config';
import _ from 'lodash';

import moment from 'moment';
const Date = ( props ) => {
	const { metaContent, dateFormat } = props;
	const { dateTime } = metaContent;
	const date = useMemo( () => {
		const momentDate = moment( dateTime );
		const momentFormat = phpToMomentFormat( dateFormat );
		return momentDate.format( momentFormat );
	}, [ dateTime, dateFormat ] );

	return <BaseMeta { ...props }>{ date }</BaseMeta>;
};

export { Date };
