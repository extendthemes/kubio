import { GutentagSelectControl } from '@kubio/controls';
import { composeWithKubioDataAndStyle } from '@kubio/core';
import { __ } from '@wordpress/i18n';

import { Button } from '../button/component';
import { Content } from '../button/inspector/content';
import { Style } from '../button/inspector/style';
import { actionOptions, getActionAttributes } from './actions';
import { Toolbar } from './toolbar';

const ButtonPropsBefore = ( { attributes, setAttributes, getAttribute } ) => {
	return (
		<GutentagSelectControl
			label={ __( 'Button Action', 'kubio' ) }
			path={ 'iconPosition' }
			options={ actionOptions }
			value={ attributes?.action }
			onChange={ ( nextAction ) =>
				setAttributes(
					getActionAttributes( nextAction, getAttribute( 'text' ) )
				)
			}
		/>
	);
};

const PaginationNavButtonEdit = ( props ) => {
	const { StyledElements } = props;

	return (
		<StyledElements.Spacing>
			<Toolbar />
			<Content
				withRecommendationsControl={ false }
				buttonPropsBefore={ <ButtonPropsBefore { ...props } /> }
			/>
			<Style />
			<Button { ...props } />
		</StyledElements.Spacing>
	);
};

export default composeWithKubioDataAndStyle( PaginationNavButtonEdit );
