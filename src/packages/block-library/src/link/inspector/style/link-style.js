import { __ } from '@wordpress/i18n';
import { ElementsEnum } from '../../elements';
import { useInheritedTypographyValue } from '@kubio/global-data';
import {
	TypographyControlPopupWithPath,
	ColorWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';

const Panel_ = ( { withPanel = true } ) => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.LINK,
	};

	const textColor = useInheritedTypographyValue( 'a', 'color' );
	const textColorHover = useInheritedTypographyValue(
		'a',
		'states.hover.color'
	);

	const content = (
		<>
			{ ' ' }
			<TypographyControlPopupWithPath
				path={ 'typography' }
				nodeType={ 'a' }
				{ ...commonOptions }
			/>
			<ColorWithPath
				label={ __( 'Text color', 'kubio' ) }
				path={ 'typography.color' }
				{ ...commonOptions }
				defaultValue={ textColor }
			/>
			<ColorWithPath
				label={ __( 'Hover text color', 'kubio' ) }
				path={ 'typography.color' }
				state={ 'hover' }
				{ ...commonOptions }
				defaultValue={ textColorHover }
			/>
		</>
	);

	if ( ! withPanel ) {
		return content;
	}

	return (
		<KubioPanelBody title={ __( 'Link style', 'kubio' ) }>
			{ content }
		</KubioPanelBody>
	);
};

const Panel = withComputedData()( Panel_ );
export default Panel;
