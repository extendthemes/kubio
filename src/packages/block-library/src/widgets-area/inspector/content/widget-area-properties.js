import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { SelectControlWithPath } from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { useSidebarsList } from '../../hooks/use-sidebars-list';
const Panel = ( { computed } ) => {
	const { sidebars } = computed;
	return (
		<>
			<PanelBody title={ __( 'Widget area', 'kubio' ) }>
				<SelectControlWithPath
					options={ sidebars }
					type={ WithDataPathTypes.ATTRIBUTE }
					path="id"
				/>
			</PanelBody>
		</>
	);
};

const useComputed = ( dataHelper ) => {
	const sidebars = useSidebarsList();
	return {
		sidebars,
	};
};

const PanelWithData = withComputedData( useComputed )( Panel );

export default PanelWithData;
