import { __ } from '@wordpress/i18n';
import { Button, Modal, ToggleControl } from '@wordpress/components';
import { useOnSave } from './use-on-save';
import { useAIData } from '@kubio/ai';
import { importDesignIndexesConfig } from '@kubio/constants';
import { useSelect } from '@wordpress/data';
import { Fragment, useEffect, useState } from '@wordpress/element';

import { getImportDesignIndexWithConversion } from '../utils';

const emptyOptions = [];

const importDesignIndex = getImportDesignIndexWithConversion();
const currentImportDesignConfig =
	importDesignIndexesConfig?.[ importDesignIndex ];
const isPrimaryImportDesignIndex = currentImportDesignConfig?.isPrimary;
const SaveModal = ( { onClose } ) => {
	const { GutentagSelectControl = Fragment } = top?.kubio?.controls || {};
	const [
		saveForAllThemesWithCurrentStyle,
		setSaveForAllThemesWithCurrentStyle,
	] = useState( ! isPrimaryImportDesignIndex );
	const [ aiData ] = useAIData();
	const { currentTheme } = useSelect( ( select ) => {
		return {
			currentTheme: select( 'core' ).getCurrentTheme().stylesheet,
		};
	}, [] );
	const siteContext = aiData?.siteContext;
	const industry = siteContext?.industry;
	const language = siteContext?.language;

	useEffect( () => {
		if ( ! currentImportDesignConfig ) {
			onClose();
			// eslint-disable-next-line no-alert -- a blocking message for a broken setup
			window.alert( 'Import design index config not found' );
		}
	}, [ currentImportDesignConfig ] );
	const { onSave, isBusy } = useOnSave( {
		currentTheme,
		industry,
		language,
		importDesignIndex,
		onClose,
		saveForAllThemesWithCurrentStyle,
		currentImportDesignConfig,
	} );

	if ( ! currentImportDesignConfig ) {
		return <></>;
	}
	return (
		<Modal
			onRequestClose={ onClose }
			title={ __( 'Saving generated Ai Site', 'kubio' ) }
			className="guest-ai-generated-sites-editor__modal"
		>
			<GutentagSelectControl
				label={ __( 'Theme', 'kubio' ) }
				value={ currentTheme }
				options={ emptyOptions }
			/>
			<GutentagSelectControl
				label={ __( 'Front Page Index', 'kubio' ) }
				value={ importDesignIndex }
				options={ emptyOptions }
			/>
			<GutentagSelectControl
				label={
					// translators: the industry of the website: the business sector or field ( e.g. restaurant, gym, law ), not factory manufacturing
					__( 'Industry', 'kubio' )
				}
				value={ industry }
				options={ emptyOptions }
			/>
			<GutentagSelectControl
				label={ __( 'Language', 'kubio' ) }
				value={ language }
				options={ emptyOptions }
			/>
			<hr />
			<h3>{ __( 'What to save:', 'kubio' ) }</h3>

			<ToggleControl
				label={ __(
					'Save for all themes with current style',
					'kubio'
				) }
				checked={ saveForAllThemesWithCurrentStyle }
				onChange={ setSaveForAllThemesWithCurrentStyle }
			></ToggleControl>
			<p>
				<strong>
					{ getSaveDescription( saveForAllThemesWithCurrentStyle ) }
				</strong>
			</p>
			<hr />
			<div className="guest-ai-generated-sites-editor__modal__footer">
				<Button isPrimary onClick={ onSave } isBusy={ isBusy }>
					{ __( 'Save', 'kubio' ) }
				</Button>
			</div>
		</Modal>
	);
};

const getSaveDescription = ( saveForAllThemesWithCurrentStyle ) => {
	const config = importDesignIndexesConfig?.[ importDesignIndex ];
	if ( ! config ) {
		return '';
	}

	if ( saveForAllThemesWithCurrentStyle ) {
		if ( isPrimaryImportDesignIndex ) {
			return __( 'Saving content and menu', 'kubio' );
		}
		return __( 'Saving content, menu and header + inner header', 'kubio' );
	}

	//saving for this theme only use cases
	if ( isPrimaryImportDesignIndex ) {
		return __(
			'Saving header + inner header and hero accent if present',
			'kubio'
		);
	}
	return __(
		'!!!!!!!!!!!!!!Careful, this is not intended in most cases. This will save a different hero accent for this front page index',
		'kubio'
	);
};

export { SaveModal };
