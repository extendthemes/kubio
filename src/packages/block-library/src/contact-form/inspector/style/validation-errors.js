import { __ } from '@wordpress/i18n';
import { ElementsEnum } from '../../elements';
import { WithDataPathTypes } from '@kubio/core';
import {
	ColorWithPath,
	BoxUnitValueControlWithPath,
	TypographyControlPopupWithPath,
	SeparatorHorizontalLine,
} from '@kubio/controls';

// the messages under the invalid fields ( Contact Form 7, Forminator ): the "Field errors" option of the notices panel
const FieldErrors = ( { colorsAndAlign = false } ) => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.VALIDATION_ERRORS,
	};

	return (
		<>
			<ColorWithPath
				label={ __( 'Background color', 'kubio' ) }
				path={ 'background.color' }
				{ ...commonOptions }
			/>
			<ColorWithPath
				label={ __( 'Text color', 'kubio' ) }
				path={ 'typography.color' }
				{ ...commonOptions }
			/>

			<SeparatorHorizontalLine />

			<TypographyControlPopupWithPath
				path={ 'typography' }
				{ ...commonOptions }
			/>

			{ ! colorsAndAlign && (
				<>
					<SeparatorHorizontalLine />

					<BoxUnitValueControlWithPath
						label={ __( 'Padding', 'kubio' ) }
						path={ 'padding' }
						capMin={ true }
						min={ 0 }
						{ ...commonOptions }
					/>
					<BoxUnitValueControlWithPath
						label={ __( 'Margin', 'kubio' ) }
						path={ 'margin' }
						{ ...commonOptions }
					/>
				</>
			) }
		</>
	);
};

export default FieldErrors;
