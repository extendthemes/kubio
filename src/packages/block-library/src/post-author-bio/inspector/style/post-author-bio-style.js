import { __ } from '@wordpress/i18n';

import { WithDataPathTypes } from '@kubio/core';
import {
	ColorWithPath,
	KubioPanelBody,
	TypographyControlPopupWithPath,
	TextShadowControlPopupWithPath,
} from '@kubio/controls';
import { ElementsEnum } from '../../elements';
import { useInheritedTypographyValue } from '@kubio/global-data';

const Panel = () => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.TEXT,
	};
	const defaultTypographyColor = useInheritedTypographyValue( 'p', 'color' );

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
		</KubioPanelBody>
	);
};

export default Panel;
