import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { WithDataPathTypes } from '@kubio/core';
import { DividersControlWithPath } from '@kubio/controls';

const DividersSection = ( props ) => {
	return (
		<PanelBody title={ __( 'Dividers', 'kubio' ) }>
			<DividersControlWithPath
				type={ WithDataPathTypes.STYLE }
				path={ 'separators' }
			/>
		</PanelBody>
	);
};

export { DividersSection };
