import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { WithDataPathTypes } from '@kubio/core';
import { useInheritedTypographyValue } from '@kubio/global-data';
//import { StyleEnum } from '../../styles';
import {
	TypographyControlPopupWithPath,
	TextShadowControlPopupWithPath,
	ColorWithPath,
} from '@kubio/controls';

import { ElementsEnum } from '../../elements';

const Panel = () => {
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
		</PanelBody>
	);
};

export default Panel;
