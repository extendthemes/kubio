import { __ } from '@wordpress/i18n';
import { WithDataPathTypes } from '@kubio/core';
import { useInheritedTypographyValue } from '@kubio/global-data';
//import { StyleEnum } from '../../styles';
import {
	TypographyControlPopupWithPath,
	TextShadowControlPopupWithPath,
	TextColorWithPath,
	KubioPanelBody,
} from '@kubio/controls';

import { ElementsEnum } from '../../elements';

const Panel = () => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.CONTAINER,
	};
	return (
		<KubioPanelBody title={ __( 'Text', 'kubio' ) }>
			{ /* Solid / Gradient / Image, as the inline text color ( 62534 ) */ }
			<TextColorWithPath
				label={ __( 'Text color', 'kubio' ) }
				path={ 'typography.color' }
				{ ...commonOptions }
				defaultValue={ useInheritedTypographyValue( 'p', 'color' ) }
			/>
			<TypographyControlPopupWithPath
				path={ 'typography' }
				type={ WithDataPathTypes.STYLE }
				nodeType={ 'p' }
			/>
			<TextShadowControlPopupWithPath
				path={ 'textShadow' }
				type={ WithDataPathTypes.STYLE }
			/>
		</KubioPanelBody>
	);
};

export default Panel;
