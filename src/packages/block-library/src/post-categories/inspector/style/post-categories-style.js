import { __ } from '@wordpress/i18n';
import {
	ColorWithPath,
	TypographyControlPopupWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { withColibriDataAutoSave, WithDataPathTypes } from '@kubio/core';
import { ElementsEnum } from '../../elements';

const commonOptions = {
	type: WithDataPathTypes.STYLE,
	style: ElementsEnum.LINK,
};

const specificOptions = {
	type: WithDataPathTypes.STYLE,
	style: [ ElementsEnum.LINK, ElementsEnum.SEPARATOR ],
};

export const CategoriesStyleControls = ( { showTypographyControl = true } ) => {
	return (
		<>
			<ColorWithPath
				label={ __( 'Link color', 'kubio' ) }
				path={ 'typography.color' }
				{ ...commonOptions }
			/>
			<ColorWithPath
				label={ __( 'Link hover color', 'kubio' ) }
				path={ 'typography.color' }
				state={ 'hover' }
				{ ...commonOptions }
			/>
			{ showTypographyControl && (
				<TypographyControlPopupWithPath
					path={ 'typography' }
					withColor={ false }
					{ ...specificOptions }
				/>
			) }
		</>
	);
};

const Panel = () => {
	return (
		<KubioPanelBody title={ __( 'Link', 'kubio' ) }>
			<CategoriesStyleControls />
		</KubioPanelBody>
	);
};

const useComputed = () => {};

const PanelWithData = withColibriDataAutoSave( useComputed )( Panel );

export default PanelWithData;
