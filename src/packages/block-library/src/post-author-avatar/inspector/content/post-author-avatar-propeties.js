import {
	HorizontalTextAlignControlWithPath,
	KubioPanelBody,
	RangeWithPath,
	ToggleControlWithPath,
	TooltipWrapper,
} from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { useInheritedTextAlign } from '@kubio/global-data';
import { __ } from '@wordpress/i18n';
import { ElementsEnum } from '../../elements';

const Panel = ( { computed } ) => {
	const { defaultTextAlign } = computed;

	return (
		<KubioPanelBody title={ __( 'Avatar Properties', 'kubio' ) }>
			<RangeWithPath
				label={ __( 'Avatar size', 'kubio' ) }
				max={ 200 }
				path={ 'avatarSize' }
				type={ WithDataPathTypes.ATTRIBUTE }
			/>
			<TooltipWrapper
				leftPosition={ '55px' }
				text={ __(
					'All user’s posts link will be added to Author Avatar',
					'kubio'
				) }
			>
				<ToggleControlWithPath
					label={ __( 'Add link', 'kubio' ) }
					type={ WithDataPathTypes.ATTRIBUTE }
					path="addLink"
				/>
			</TooltipWrapper>
			<HorizontalTextAlignControlWithPath
				label={ __( 'Horizontal align', 'kubio' ) }
				path="textAlign"
				type={ WithDataPathTypes.STYLE }
				style={ ElementsEnum.OUTER }
				defaultValue={ defaultTextAlign }
			/>
		</KubioPanelBody>
	);
};

const useComputed = () => {
	const defaultTextAlign = useInheritedTextAlign();

	return {
		defaultTextAlign,
	};
};

export default withComputedData( useComputed )( Panel );
