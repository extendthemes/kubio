import { useContext, createContext, memo, useMemo } from '@wordpress/element';

import _ from 'lodash';
import {
	useDisableSystemTemplates,
	DisabledPageNotice,
} from './disabled-notice';
import { useDemoPartsList } from './use-demo-parts-list';
import { __ } from '@wordpress/i18n';

import { useSelect } from '@wordpress/data';

const CheckDisabledImportContext = createContext( {
	text: null,
	isDisabled: false,
} );

const fallbackTextWhenOnTemplate = memo( () => {
	return <div>{ __( "You can't import page content", 'kubio' ) }</div>;
} );

const CheckDisabledImportWrapper = memo( ( { children } ) => {
	const { selectedDemoPart } = useDemoPartsList();

	const disabledStatusPerTemplate =
		useDisableSystemTemplates( selectedDemoPart );
	const { currentPostIsPage } = useSelect( ( select ) => {
		const { getPage = _.noop } = select( 'kubio/edit-site' ) || {};
		const page = getPage();
		const { postType } = page?.context || {};
		const currentPostIsPage = postType === 'page';
		return { currentPostIsPage };
	}, [] );

	const demoPartIsDisabled = _.isEmpty( selectedDemoPart );

	const contextValue = useMemo( () => {
		const currentPageTemplate = disabledStatusPerTemplate.find(
			( { isCurrentPageTemplate } ) => isCurrentPageTemplate
		);
		const selectedDemoPartStatus = disabledStatusPerTemplate.find(
			( { isSelectedDemoPart } ) => isSelectedDemoPart
		);
		if ( selectedDemoPartStatus && selectedDemoPartStatus?.isDisabled ) {
			return {
				text: selectedDemoPartStatus.noticeText,
				isDisabled: selectedDemoPartStatus.isDisabled,
			};
		}

		if (
			( currentPageTemplate && selectedDemoPart?.type === 'page' ) ||
			( selectedDemoPart?.type === 'page' && ! currentPostIsPage )
		) {
			return {
				text: DisabledPageNotice,
				isDisabled: true,
			};
		}

		return {
			text: fallbackTextWhenOnTemplate,
			isDisabled: demoPartIsDisabled,
		};
	}, [ disabledStatusPerTemplate, selectedDemoPart, currentPostIsPage ] );
	return (
		<CheckDisabledImportContext.Provider value={ contextValue }>
			{ children }
		</CheckDisabledImportContext.Provider>
	);
} );

const useCheckDisabledImport = () => {
	return useContext( CheckDisabledImportContext );
};

export { CheckDisabledImportWrapper, useCheckDisabledImport };
