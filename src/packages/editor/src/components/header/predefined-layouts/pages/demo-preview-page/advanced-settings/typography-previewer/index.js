import { __ } from '@wordpress/i18n';
import { memo } from '@wordpress/element';
import _ from 'lodash';
import { Previewer } from './previewer';

const TypographyPreviewer = memo( ( { typography } ) => {
	return (
		<tr className="kubio-predefined-layouts__typography-previewer">
			<td>{ __( 'Starter site typography', 'kubio' ) }</td>
			<Previewer typography={ typography } />
		</tr>
	);
} );

export { TypographyPreviewer };
