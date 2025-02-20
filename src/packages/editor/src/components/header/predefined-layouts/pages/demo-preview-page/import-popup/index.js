import { PredefinedLayoutsInnerModal } from '../../../common';
import { memo, useCallback, useMemo, useState } from '@wordpress/element';
import { whatToImportValues, whatToImportOptions } from './config';
import { ImportCard } from './import-card';
import { Button } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

const ImportPopup = memo(
	( {
		onClose,
		onImportContent,
		onImportFullPage,
		onImportStarterSite,
		isFreeBuild,
		currentTemplateIsClassic,
		currentDemoSite,
	} ) => {
		//On third party when importing a tempalte the content option is disable so we set the initial option as full page
		const initialValue = useMemo( () => {
			return currentTemplateIsClassic
				? whatToImportValues.FULL_PAGE
				: whatToImportValues.CONTENT;
		}, [ currentTemplateIsClassic ] );

		const [ value, setValue ] = useState( initialValue );

		const onSelect = useCallback(
			( newValue ) => {
				if ( newValue !== value ) {
					setValue( newValue );
				}
			},
			[ value, setValue ]
		);

		const cardsOptions = useMemo( () => {
			return whatToImportOptions.map( ( item ) => {
				const extraOptions = {};
				if ( item.value === whatToImportValues.FULL_PAGE ) {
					//when the selected demo page is a template that is classic we let full page import on free. Otherwise full page import is disalbed
					if ( isFreeBuild && ! currentTemplateIsClassic ) {
						extraOptions.isFreeOnPro = true;
						extraOptions.urlArgs = {
							source: 'templates_gallery',
							content: currentDemoSite?.label,
						};
					}
				}
				if ( item.value === whatToImportValues.CONTENT ) {
					//When you are importing a template disable the content option
					if ( currentTemplateIsClassic ) {
						extraOptions.isDisabled = true;
					}
				}
				return {
					...item,
					...extraOptions,
				};
			} );
		}, [ currentTemplateIsClassic, isFreeBuild, currentDemoSite ] );

		const onImport = () => {
			switch ( value ) {
				case whatToImportValues.CONTENT:
					onImportContent();
					return;
				case whatToImportValues.FULL_PAGE:
					onImportFullPage();
					return;
				case whatToImportValues.FULL_STARTER_SITE:
					onClose();
					onImportStarterSite();
			}
		};

		return (
			<PredefinedLayoutsInnerModal
				title={ <Header /> }
				onClose={ onClose }
			>
				<div className="kubio-predefined-layouts__preview-page__import-popup">
					<div className="kubio-predefined-layouts__preview-page__import-popup__list">
						{ cardsOptions.map( ( item ) => (
							<ImportCard
								key={ item.value }
								{ ...item }
								isActive={ value === item.value }
								onClick={ () => onSelect( item.value ) }
							/>
						) ) }
					</div>
					<div className="kubio-predefined-layouts__preview-page__import-popup__footer d-flex justify-content-end">
						<Button isPrimary onClick={ onImport }>
							{ __( 'Import selection', 'kubio' ) }
						</Button>
					</div>
				</div>
			</PredefinedLayoutsInnerModal>
		);
	}
);

const Header = memo( () => {
	return (
		<span style={ { fontWeight: '700' } }>
			{ __( 'What to import:', 'kubio' ) }
		</span>
	);
} );
export { ImportPopup };
