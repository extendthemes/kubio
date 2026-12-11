import {
	HorizontalTextAlignControlWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { ElementsEnum } from '../elements';
import { WithDataPathTypes } from '@kubio/core';
import { ContentInspectorControls } from '@kubio/inspectors';
import { __ } from '@wordpress/i18n';

const Content = () => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.OUTER,
	};

	return (
		<ContentInspectorControls>
			<KubioPanelBody title={ __( 'Properties', 'kubio' ) }>
				<HorizontalTextAlignControlWithPath
					label={ __( 'Horizontal align', 'kubio' ) }
					path="textAlign"
					{ ...commonOptions }
				/>
			</KubioPanelBody>
		</ContentInspectorControls>
	);
};

export { Content };
