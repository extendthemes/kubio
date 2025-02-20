import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import { withComputedData, WithDataPathTypes } from '@kubio/core';
import {
	ColorWithPath,
	RangeWithUnitWithPath,
	TypographyControlPopupWithPath,
} from '@kubio/controls';
import { ElementsEnum } from '../../blocks/gallery/elements';
import { useInheritedTypographyValue } from '@kubio/global-data';

const Panel = ( { computed } ) => {
	const { caption, inheritedTextColor } = computed;
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.CAPTION,
	};

	if ( ! caption?.enabled ) {
		return <></>;
	}

	return (
		<PanelBody title={ __( 'Caption', 'kubio' ) } initialOpen={ false }>
			<ColorWithPath
				label={ __( 'Background color', 'kubio' ) }
				path={ 'background.color' }
				{ ...commonOptions }
			/>

			<ColorWithPath
				label={ __( 'Text color', 'kubio' ) }
				path={ 'typography.color' }
				{ ...commonOptions }
				defaultValue={ inheritedTextColor }
			/>

			<TypographyControlPopupWithPath
				path={ 'typography' }
				{ ...commonOptions }
			/>

			<RangeWithUnitWithPath
				label={ __( 'Spacing', 'kubio' ) }
				path={ [ 'padding.top', 'padding.bottom' ] }
				min={ 0 }
				max={ 20 }
				{ ...commonOptions }
			/>
		</PanelBody>
	);
};

const useComputed = ( dataHelper ) => {
	const caption = dataHelper.getProp( 'caption' );
	const parentDataHelper = dataHelper.withParent();
	const linkEnabled =
		[ 'lightbox', 'link', 'media' ].indexOf(
			dataHelper.getProp( 'clickBehaviour' )
		) !== -1;
	const inheritedTextColor = useInheritedTypographyValue(
		linkEnabled ? 'a' : 'p',
		'color'
	);

	return {
		caption,
		inheritedTextColor,
	};
};

const CaptionStyleProperties = withComputedData( useComputed )( Panel );
export { CaptionStyleProperties };
