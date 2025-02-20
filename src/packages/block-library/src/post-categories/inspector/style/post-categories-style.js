import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import {
	BoxShadowWithPath,
	BordersAndRadiusWithPath,
	ColorWithPath,
	InputControlWithPath,
	TypographyControlPopupWithPath,
} from '@kubio/controls';
import { withColibriDataAutoSave, WithDataPathTypes } from '@kubio/core';
import { ElementsEnum } from '../../elements';
import _ from 'lodash';

const Panel = ( { computed } ) => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.LINK,
	};

	const specificOptions = {
		type: WithDataPathTypes.STYLE,
		style: [ ElementsEnum.LINK, ElementsEnum.SEPARATOR ],
	};

	return (
		<PanelBody title={ __( 'Link', 'kubio' ) }>
			<ColorWithPath
				label={ __( 'Link color', 'kubio' ) }
				path={ 'typography.color' }
				{ ...commonOptions }
			/>
			<ColorWithPath
				label={ __( 'Link hover color', 'kubio' ) }
				path={ 'typography.color' }
				state={ 'hover' }
				{ ...commonOptions }
			/>
			<TypographyControlPopupWithPath
				path={ 'typography' }
				withColor={ false }
				{ ...specificOptions }
			/>
		</PanelBody>
	);
};

const useComputed = ( dataHelper ) => {};

const PanelWithData = withColibriDataAutoSave( useComputed )( Panel );

export default PanelWithData;
