import {
	HorizontalTextAlignControlWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { WithDataPathTypes, withComputedData } from '@kubio/core';
import { ElementsEnum } from '../../elements';
import { __ } from '@wordpress/i18n';
import { useInheritedTextAlign } from '@kubio/global-data';

const Panel = ( { computed } ) => {
	const { defaultTextAlign } = computed;

	return (
		<KubioPanelBody title={ __( 'Author Bio Properties', 'kubio' ) }>
			<HorizontalTextAlignControlWithPath
				label={ __( 'Text align', 'kubio' ) }
				path="textAlign"
				useContentAlignIcons={ false }
				defaultValue={ defaultTextAlign }
				type={ WithDataPathTypes.STYLE }
				style={ ElementsEnum.TEXT }
			/>
		</KubioPanelBody>
	);
};

const useComputed = ( dataHelper ) => {
	const defaultTextAlign = useInheritedTextAlign();

	return {
		dataHelper,
		defaultTextAlign,
	};
};

const PanelWithData = withComputedData( useComputed )( Panel );
export default PanelWithData;
