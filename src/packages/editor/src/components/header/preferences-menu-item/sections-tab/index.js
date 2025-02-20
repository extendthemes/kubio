import { useDispatch, useSelect } from '@wordpress/data';
import { store as blockEditorStore } from '@wordpress/block-editor';
import { CheckboxControl } from '@wordpress/components';
import { useReducer } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

const CATEGORY_ACTIONS = {
	REMOVE: 'remove',
	ADD: 'add',
};

const excludedCategoriesReducer = ( categories, action ) => {
	switch ( action.type ) {
		case CATEGORY_ACTIONS.REMOVE:
			if ( categories.indexOf( action.category ) > -1 ) {
				categories.splice( categories.indexOf( action.category ), 1 );
				action.updateAPI( categories );
			}
			return [ ...categories ];

		case CATEGORY_ACTIONS.ADD:
			if ( categories.indexOf( action.category ) === -1 ) {
				categories.push( action.category );
				action.updateAPI( categories );
			}
			return [ ...categories ];
	}
	return categories;
};

const SectionsList = () => {
	const excludedSectionCategories = useSelect( ( select ) => {
		const { getExcludedSectionCategories } = select( 'kubio/edit-site' );

		return getExcludedSectionCategories();
	} );

	const [ excludedCategories, excludedCategoriesDispatch ] = useReducer(
		excludedCategoriesReducer,
		excludedSectionCategories
	);
	const area = 'content';

	const { updateExcludedSectionCategories } =
		useDispatch( 'kubio/edit-site' );

	const patternCategories = useSelect(
		( select ) => {
			const { getSettings } = select( blockEditorStore );
			const exceptCategories = [
				'kubio-content/custom',
				'kubio-content/blank',
			];

			return getSettings().__experimentalBlockPatternCategories.filter(
				( category ) => {
					return (
						category.name.indexOf( `kubio-${ area }` ) === 0 &&
						( category.hasOwnProperty( 'cloudId' ) ||
							exceptCategories.includes( category.name ) )
					);
				}
			);
		},
		[ area ]
	);

	const setChecked = ( checked, category ) => {
		if ( checked === false ) {
			excludedCategoriesDispatch( {
				type: CATEGORY_ACTIONS.ADD,
				category,
				updateAPI: updateExcludedSectionCategories,
			} );
		} else {
			excludedCategoriesDispatch( {
				type: CATEGORY_ACTIONS.REMOVE,
				category,
				updateAPI: updateExcludedSectionCategories,
			} );
		}
	};

	return (
		<>
			<h3>{ __( 'Visible sections', 'kubio' ) }</h3>
			<p>
				{ __(
					"Disable section categories that you don't want to appear in the inserter. They can always be toggled back on later.",
					'kubio'
				) }
			</p>
			{ patternCategories.map( ( category ) => (
				<CheckboxControl
					label={ category.label }
					key={ category.name }
					checked={
						excludedCategories.indexOf( category.name ) === -1
					}
					onChange={ ( checked ) => {
						setChecked( checked, category.name );
					} }
				/>
			) ) }
		</>
	);
};
export const SectionsTab = () => {
	return <SectionsList />;
};
