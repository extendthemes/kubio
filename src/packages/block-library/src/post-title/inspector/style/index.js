import {
	ColorWithPath,
	TextShadowControlPopupWithPath,
	TypographyControlPopupWithPath,
} from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { useInheritedTypographyValue } from '@kubio/global-data';
import { StyleInspectorControls } from '@kubio/inspectors';
import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { ElementsEnum } from '../../elements';

const Style_ = ( { dataHelper } ) => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.CONTAINER,
	};

	const headingType = dataHelper.getAttribute( 'headingType' )
		? dataHelper.getAttribute( 'headingType' )
		: 'h2';

	return (
		<PanelBody title={ __( 'Post title', 'kubio' ) }>
			<ColorWithPath
				label={ __( 'Text color', 'kubio' ) }
				path={ 'typography.color' }
				{ ...commonOptions }
				defaultValue={ useInheritedTypographyValue(
					headingType,
					'color'
				) }
			/>
			<ColorWithPath
				label={ __( 'Text hover color', 'kubio' ) }
				path={ 'typography.color' }
				{ ...commonOptions }
				state={ 'hover' }
			/>
			<TypographyControlPopupWithPath
				path={ 'typography' }
				{ ...commonOptions }
				nodeType={ headingType }
			/>
			<TextShadowControlPopupWithPath
				path={ 'textShadow' }
				{ ...commonOptions }
			/>
		</PanelBody>
	);
};

const ComposedStyle = withComputedData()( Style_ );

const Style = () => (
	<StyleInspectorControls>
		<ComposedStyle />
	</StyleInspectorControls>
);
export { Style };
