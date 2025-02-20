import { __ } from '@wordpress/i18n';
import ButtonEdit from '../button/edit';
import { GutentagSelectControl } from '@kubio/controls';
import { composeWithKubioDataAndStyle } from '@kubio/core';
import _ from 'lodash';

const PaginationNavButtonEdit = ( props ) => {
	const { attributes, setAttributes, getAttribute, StyledElements } = props;

	const actionOptions = [
		{ label: __( 'Previous', 'kubio' ), value: 'prev' },
		{ label: __( 'Next', 'kubio' ), value: 'next' },
	];

	return (
		<StyledElements.Spacing>
			<ButtonEdit
				{ ...props }
				dynamicLink={ true }
				withToolbar={ false }
				buttonPropsBefore={
					<GutentagSelectControl
						label={ __( 'Button Action', 'kubio' ) }
						path={ 'iconPosition' }
						options={ actionOptions }
						value={ attributes?.action }
						onChange={ ( nextAction ) => {
							// TODO: Refactor setAttributes in one call
							setAttributes( {
								action: nextAction,
							} );
							const newText = _.find( actionOptions, {
								value: nextAction,
							} )?.label;
							setAttributes( {
								text: newText
									? newText
									: getAttribute( 'text' ),
							} );
						} }
					/>
				}
			/>
		</StyledElements.Spacing>
	);
};

export default composeWithKubioDataAndStyle( PaginationNavButtonEdit );
