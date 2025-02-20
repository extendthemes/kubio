import { ContentInspectorControls } from '@kubio/inspectors';
import { WithDataPathTypes } from '@kubio/core';
import { SelectControlWithPath } from '@kubio/controls';
import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { InputProperties } from './input-properties';
import { ButtonProperties } from './button-properties';

const layoutTypes = [
	{ label: __( 'Input and button', 'kubio' ), value: 'inputAndButton' },
	{ label: __( 'Input only', 'kubio' ), value: 'inputOnly' },
	//{ label: __('Button with lightbox', 'kubio'), value: 'iconWithLightbox' },
];

const Content = ( props ) => {
	return (
		<ContentInspectorControls>
			<PanelBody title={ __( 'Search Properties', 'kubio' ) }>
				<SelectControlWithPath
					label={ __( 'Layout', 'kubio' ) }
					options={ layoutTypes }
					type={ WithDataPathTypes.PROP }
					path="layout"
				></SelectControlWithPath>
				<InputProperties />
				<ButtonProperties />
			</PanelBody>
		</ContentInspectorControls>
	);
};

export { Content };
