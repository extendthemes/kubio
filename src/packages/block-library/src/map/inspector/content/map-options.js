import { BaseControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import {
	InputControlWithPath,
	RangeWithUnitWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { ElementsEnum } from '../../elements';

const heightOptions = {
	units: [ { label: 'PX', value: 'px' } ],
	optionsByUnit: {
		px: {
			min: 200,
			max: 1000,
			step: 1,
		},
	},
};

const MapOptionsControls = () => {
	return (
		<>
			<InputControlWithPath
				label={ __( 'Address', 'kubio' ) }
				type={ WithDataPathTypes.ATTRIBUTE }
				path="address"
			/>

			<RangeWithUnitWithPath
				label={ __( 'Zoom', 'kubio' ) }
				type={ WithDataPathTypes.ATTRIBUTE }
				max={ 15 }
				min={ 1 }
				path={ 'zoom' }
			/>

			<RangeWithUnitWithPath
				label={ __( 'Height', 'kubio' ) }
				type={ WithDataPathTypes.STYLE }
				style={ ElementsEnum.OUTER }
				max={ 1000 }
				min={ 200 }
				default={ 350 }
				capMin
				path={ 'height' }
				{ ...heightOptions }
			/>

			<BaseControl>
				<BaseControl.VisualLabel>
					API key (
					<a
						href="https://developers.google.com/maps/documentation/embed/get-api-key"
						target="_blank"
						rel="noreferrer"
					>
						Get your API key here
					</a>
					)
				</BaseControl.VisualLabel>
			</BaseControl>
			<InputControlWithPath
				type={ WithDataPathTypes.ATTRIBUTE }
				path="apiKey"
			/>
		</>
	);
};

const Panel = () => {
	return (
		<KubioPanelBody title={ __( 'Map Properties', 'kubio' ) }>
			<MapOptionsControls />
		</KubioPanelBody>
	);
};

export default Panel;
export { MapOptionsControls };
