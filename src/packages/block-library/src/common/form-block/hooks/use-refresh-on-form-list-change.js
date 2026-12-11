import { useDeepMemo } from '@kubio/core';
import { useSelect } from '@wordpress/data';
import { get } from 'lodash';

//the form list is loaded with some delay to let the page boot up faster. This hoc is need to trigger a refresh on the
//contact form/ subscribe form blocks when the forms are updated. Without this the user need to make a change on block
//for the list to be updated
const useRefreshOnFormListChange = ( formListStore ) => {
	const { formOptions, isLoading, labelsByType, shortcodeTagByType } =
		useSelect(
			( select ) => {
				const {
					getFormOptions,
					getLoading,
					getLabelsByType,
					getShortcodeTagByType,
				} = select( formListStore );
				return {
					formOptions: getFormOptions(),
					isLoading: getLoading(),
					labelsByType: getLabelsByType(),
					shortcodeTagByType: getShortcodeTagByType(),
				};
			},
			[ formListStore ]
		);
	const memoisedFormOptions = useDeepMemo( () => {
		// return formOptions;

		const formTypesOptions = Object.keys( formOptions ).map( ( type ) => {
			const items = get( formOptions, type, [] ).map( ( item ) => {
				return { ...item, value: String( item.value ) };
			} );
			return {
				label: get( labelsByType, type, type ),
				items,
				value: get( shortcodeTagByType, type, type ),
			};
		} );
		return formTypesOptions;
	}, [ formOptions ] );

	return {
		isLoading,
		formOptions: memoisedFormOptions,
	};
};

export { useRefreshOnFormListChange };
