import { __ } from '@wordpress/i18n';

import {
	ColorWithPath,
	KubioPanelBody,
	TypographyControlPopupWithPath,
	TextShadowControlPopupWithPath,
} from '@kubio/controls';
import { WithDataPathTypes, withComputedData } from '@kubio/core';
import { ElementsEnum } from '../../elements';
import { useInheritedTypographyValue } from '@kubio/global-data';

const Panel_ = ( props ) => {
	const { computed } = props;
	const { addLink, linkDefaultValue, defaultTypographyColor } = computed;

	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.TEXT,
	};

	return (
		<KubioPanelBody title={ __( 'Text', 'kubio' ) }>
			<ColorWithPath
				label={ __( 'Text color', 'kubio' ) }
				path={ 'typography.color' }
				defaultValue={ defaultTypographyColor }
				{ ...commonOptions }
			/>
			<TypographyControlPopupWithPath
				path={ 'typography' }
				{ ...commonOptions }
			/>
			<TextShadowControlPopupWithPath
				path={ 'textShadow' }
				{ ...commonOptions }
			/>
			{ addLink && (
				<ColorWithPath
					label={ __( 'Link hover color', 'kubio' ) }
					path={ 'typography.color' }
					defaultValue={ linkDefaultValue }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.LINK }
					state={ 'hover' }
				/>
			) }
		</KubioPanelBody>
	);
};

export const useComputed = ( dataHelper ) => {
	const defaultTypographyColor = useInheritedTypographyValue( 'p', 'color' );
	return {
		addLink: dataHelper.getAttribute( 'addLink' ),
		linkDefaultValue: dataHelper.getStyle(
			'typography.color',
			defaultTypographyColor,
			{
				styledComponent: ElementsEnum.TEXT,
				state: 'hover',
			}
		),
		defaultTypographyColor,
	};
};

const Panel = withComputedData( useComputed )( Panel_ );

export default Panel;
