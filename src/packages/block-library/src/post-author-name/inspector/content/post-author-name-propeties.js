import {
	HorizontalTextAlignControlWithPath,
	KubioPanelBody,
	ToggleControlWithPath,
	TooltipWrapper,
} from '@kubio/controls';
import { WithDataPathTypes, withComputedData } from '@kubio/core';
import { ElementsEnum } from '../../elements';
import { __ } from '@wordpress/i18n';
import { useInheritedTextAlign } from '@kubio/global-data';

const Panel = ( { computed } ) => {
	const { defaultTextAlign } = computed;

	return (
		<KubioPanelBody title={ __( 'Author Name Properties', 'kubio' ) }>
			<HorizontalTextAlignControlWithPath
				label={ __( 'Text align', 'kubio' ) }
				path="textAlign"
				useContentAlignIcons={ false }
				defaultValue={ defaultTextAlign }
				type={ WithDataPathTypes.STYLE }
				style={ ElementsEnum.TEXT }
				skipJustify
			/>

			<TooltipWrapper
				leftPosition={ '55px' }
				text={ __(
					'All user’s posts link will be added to Author Name',
					'kubio'
				) }
			>
				<ToggleControlWithPath
					label={ __( 'Add link', 'kubio' ) }
					type={ WithDataPathTypes.ATTRIBUTE }
					path="addLink"
				/>
			</TooltipWrapper>
		</KubioPanelBody>
	);
};

const useComputed = () => {
	const defaultTextAlign = useInheritedTextAlign();

	return {
		defaultTextAlign,
	};
};

const PanelWithData = withComputedData( useComputed )( Panel );
export default PanelWithData;
