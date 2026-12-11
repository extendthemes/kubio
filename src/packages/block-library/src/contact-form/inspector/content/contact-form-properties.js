import { PanelWrapper } from '../../../common/components/panel-wrapper';
import { __ } from '@wordpress/i18n';
import {
	HorizontalTextAlignControlWithPath,
	ToggleControlWithPath,
} from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { ElementsEnum } from '../../elements';

import { ShortcodeControls } from '../../../common/form-block';
import { useInheritedTextAlign } from '@kubio/global-data';
import { properties } from '../../config';
import { storeKey, useContactFormApi } from '../../use-contact-form-api';

const Panel_ = ( { computed, dataHelper, withPanel = true } ) => {
	const { defaultTextAlign } = computed;
	return (
		<PanelWrapper
			withPanel={ withPanel }
			title={ __( 'Contact form properties', 'kubio' ) }
		>
			<ShortcodeControls
				formListStore={ storeKey }
				useFormApi={ useContactFormApi }
				dataHelper={ dataHelper }
				supportedPlugins={ properties.supportedPlugins }
				showIconvertMarketeNotice={ true }
			/>

			<ToggleControlWithPath
				label={ __( "Use plugin's style", 'kubio' ) }
				path={ 'useShortcodeStyle' }
				type={ WithDataPathTypes.ATTRIBUTE }
			/>
			<HorizontalTextAlignControlWithPath
				label={ __( 'Form elements align', 'kubio' ) }
				path="textAlign"
				defaultValue={ defaultTextAlign }
				type={ WithDataPathTypes.STYLE }
				style={ ElementsEnum.FORM_CONTAINER }
			/>
		</PanelWrapper>
	);
};

const useComputed = () => {
	const defaultTextAlign = useInheritedTextAlign();
	return { defaultTextAlign };
};
const Panel = withComputedData( useComputed )( Panel_ );

export default Panel;
