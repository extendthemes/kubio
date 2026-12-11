import { Button } from '@wordpress/components';
import { memo, useCallback, useEffect, useState } from '@wordpress/element';
import classnames from 'classnames';
import { useCategory } from '../../contexts';
import { useSelect } from '@wordpress/data';

const CategoriesList = memo( () => {
	const {
		categoriesList = [],
		selectedCategory,
		setSelectedCategory,
		nrOfItemsPerCategory,
	} = useCategory();

	const excludedSectionCategories = useSelect( ( select ) => {
		const { getExcludedSectionCategories } = select( 'kubio/edit-site' );

		return getExcludedSectionCategories();
	} );

	const filteredList = categoriesList.filter(
		( category ) => ! excludedSectionCategories.includes( category.value )
	);

	const [ internalSelectedCategory, setInternalSelectedCategory ] =
		useState( selectedCategory );

	const onClickCategory = useCallback(
		( category ) => {
			if ( category !== selectedCategory ) {
				setInternalSelectedCategory( category );
				setSelectedCategory( category );
			}
		},
		[ setSelectedCategory, selectedCategory, setInternalSelectedCategory ]
	);

	useEffect( () => {
		if ( internalSelectedCategory !== selectedCategory ) {
			setInternalSelectedCategory( selectedCategory );
		}
	}, [ selectedCategory ] );

	return (
		// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- only stops the click from reaching the parent, the items are buttons
		<div
			className="kubio-predefined-layouts__category-list"
			onClick={ ( e ) => e.stopPropagation() }
		>
			<div className="kubio-predefined-layouts__category-list__title">
				CATEGORIES
			</div>
			{ filteredList.map( ( { label, value } ) => (
				<Button
					key={ value }
					onClick={ () => onClickCategory( value ) }
					className={ classnames(
						'kubio-predefined-layouts__category-list__item',
						{
							'kubio-predefined-layouts__category-list__item--active':
								value === internalSelectedCategory,
						}
					) }
				>
					{ label }
					<span>{ nrOfItemsPerCategory[ value ] }</span>
				</Button>
			) ) }
		</div>
	);
} );

export { CategoriesList };
