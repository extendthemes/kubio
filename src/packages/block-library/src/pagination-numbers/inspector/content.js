import { HorizontalTextAlignControlWithPath } from '@kubio/controls';
import { ElementsEnum } from '../elements';
import { WithDataPathTypes } from '@kubio/core';
import { ContentInspectorControls } from '@kubio/inspectors';
import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

const Content = () => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.OUTER,
	};

	return (
		<ContentInspectorControls>
			<PanelBody title={ __( 'Properties', 'kubio' ) }>
				<HorizontalTextAlignControlWithPath
					label={ __( 'Horizontal align', 'kubio' ) }
					path="textAlign"
					{ ...commonOptions }
				/>
			</PanelBody>
		</ContentInspectorControls>
	);
};

export { Content };
