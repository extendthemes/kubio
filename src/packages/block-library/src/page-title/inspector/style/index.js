import {
	ColorWithPath,
	TextShadowControlPopupWithPath,
	TypographyControlPopupWithPath,
} from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { StyleInspectorControls } from '@kubio/inspectors';
import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { ElementsEnum } from '../../elements';
import { useInheritedTypographyValue } from '@kubio/global-data';
import { getTagName } from '../../../heading/config';

const Panel = ( { computed } ) => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.CONTAINER,
	};

	return (
		<PanelBody title={ __( 'Text', 'kubio' ) }>
			<ColorWithPath
				label={ __( 'Text color', 'kubio' ) }
				path={ 'typography.color' }
				{ ...commonOptions }
				defaultValue={ useInheritedTypographyValue(
					computed.holderName,
					'color'
				) }
			/>
			<TypographyControlPopupWithPath
				path={ 'typography' }
				withColor={ false }
			/>
			<TextShadowControlPopupWithPath
				path={ 'textShadow' }
				{ ...commonOptions }
			/>
		</PanelBody>
	);
};
const computed = ( dataHelper ) => {
	const holderName = getTagName( dataHelper );
	return {
		holderName,
	};
};

const ComputedStyle = withComputedData( computed )( Panel );

const Style = () => {
	return (
		<StyleInspectorControls>
			<ComputedStyle />
		</StyleInspectorControls>
	);
};

export { Style };
