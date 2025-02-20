import { __ } from '@wordpress/i18n';
import {
	HorizontalTextAlignControlWithPath,
	RangeWithUnitWithPath,
	InputControlWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { WithDataPathTypes, withComputedData } from '@kubio/core';
import { ElementsEnum } from '../../elements';
const Component = () => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.CONTAINER,
	};
	return (
		<>
			<KubioPanelBody
				title={ __( 'Post categories properties', 'kubio' ) }
			>
				<RangeWithUnitWithPath
					label={ __( 'Space between links', 'kubio' ) }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.LINK }
					min={ 0 }
					max={ 50 }
					path={ [ 'margin.right', 'margin.left' ] }
				/>
				<HorizontalTextAlignControlWithPath
					label={ __( 'Horizontal align', 'kubio' ) }
					path="textAlign"
					{ ...commonOptions }
				/>
				<InputControlWithPath
					label={ __( 'Separator', 'kubio' ) }
					type={ WithDataPathTypes.ATTRIBUTE }
					path={ 'separator' }
				/>
				<InputControlWithPath
					label={ __( 'No category placeholder', 'kubio' ) }
					type={ WithDataPathTypes.ATTRIBUTE }
					path="placeholder"
				/>
			</KubioPanelBody>
		</>
	);
};

export default Component;
