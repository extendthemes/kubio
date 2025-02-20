import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import FrameOptions from './effect-options/frame-options';
import Overlay from './effect-options/overlay';
import { AvailableInPro } from '@kubio/pro';

const urlArgs = {
	source: 'image',
	content: 'effects',
};

const Panel = () => {
	return (
		<PanelBody
			title={ __( 'Effect options', 'kubio' ) }
			initialOpen={ false }
		>
			<FrameOptions />
			{
			}
			<AvailableInPro displayModal={ false } urlArgs={ urlArgs } />
		</PanelBody>
	);
};

export default Panel;
