import { __ } from '@wordpress/i18n';
import {
	HorizontalTextAlignControlWithPath,
	RangeWithUnitWithPath,
	InputControlWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { ElementsEnum } from '../../elements';
const Component = () => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.CONTAINER,
	};
	return (
		<>
			<KubioPanelBody title={ __( 'Post tags properties', 'kubio' ) }>
				<RangeWithUnitWithPath
					label={ __( 'Space between links', 'kubio' ) }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.LINK }
					min={ 0 }
					max={ 50 }
					path={ 'margin.right' }
				/>
				<HorizontalTextAlignControlWithPath
					label={ __( 'Horizontal align', 'kubio' ) }
					path="textAlign"
					{ ...commonOptions }
				/>

				<InputControlWithPath
					label={ __( 'No tag placeholder', 'kubio' ) }
					type={ WithDataPathTypes.ATTRIBUTE }
					path="placeholder"
				/>
			</KubioPanelBody>
		</>
	);
};

export default Component;
