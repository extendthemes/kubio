import { BaseMeta } from '../base-meta';
import { useMemo } from '@wordpress/element';
import _ from 'lodash';

import moment from 'moment';

const Time = ( props ) => {
	const { metaContent } = props;
	const { dateTime } = metaContent;
	const time = useMemo( () => {
		const momentDate = moment( dateTime );
		return momentDate.format( 'hh:mm A' );
	}, [ dateTime ] );
	return <BaseMeta { ...props }>{ time }</BaseMeta>;
};

export { Time };
