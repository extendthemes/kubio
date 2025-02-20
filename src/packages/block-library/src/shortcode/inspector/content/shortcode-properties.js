import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { TextareaControlWithPath } from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
const Panel = () => {
	return (
		<PanelBody title={ __( 'Shortcode Properties', 'kubio' ) }>
			<TextareaControlWithPath
				path={ 'shortcode' }
				type={ WithDataPathTypes.ATTRIBUTE }
			/>
		</PanelBody>
	);
};
export default Panel;
