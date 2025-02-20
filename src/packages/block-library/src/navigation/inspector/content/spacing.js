import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { NavigationElementsEnum } from '../../blocks/navigation/elements';
import { RangeWithPath, RangeWithUnitWithPath } from '@kubio/controls';

const SpacingSection = ( props ) => {
	return (
		<PanelBody title={ __( 'Spacing', 'kubio' ) } initialOpen={ false }>
			<RangeWithUnitWithPath
				label={ __( 'Top spacing', 'kubio' ) }
				path={ 'padding.top' }
				type="style"
				style={ NavigationElementsEnum.NAVIGATION_SECTION }
			/>

			<RangeWithUnitWithPath
				label={ __( 'Bottom spacing', 'kubio' ) }
				path={ 'padding.bottom' }
				type="style"
				style={ NavigationElementsEnum.NAVIGATION_SECTION }
			/>
		</PanelBody>
	);
};

export { SpacingSection };
