import { compose } from '@wordpress/compose';
import { ElementsEnum } from './elements';
import { withColibriData, withStyledElements } from '@kubio/core';
import { CanvasIcon } from '@kubio/controls';

const Component = ( props ) => {
	const { computed, StyledElements } = props;
	const { layout, buttonType, inputPlaceholder, buttonText, icon } = computed;

	const onButtonClick = ( event ) => {
		event.preventDefault();
		event.stopPropagation();
	};

	return (
		<>
			<StyledElements.Outer>
				{ /* <StyledElements.Lightbox {...innerBlocksProps} /> */ }
				<StyledElements.Form>
					<StyledElements.Input placeholder={ inputPlaceholder } />
					<StyledElements.Button
						onClick={ onButtonClick }
						shouldRender={ 'inputAndButton' === layout }
					>
						<StyledElements.Icon
							tag={ CanvasIcon }
							name={ icon }
							shouldRender={ 'icon' === buttonType }
						/>
						{ 'text' === buttonType && buttonText }
					</StyledElements.Button>
				</StyledElements.Form>
			</StyledElements.Outer>
		</>
	);
};

const stylesMapper = () => {
	return {
		[ ElementsEnum.FORM ]: {
			className: () => {
				return [ 'd-flex search-form' ];
			},
		},
		[ ElementsEnum.BUTTON ]: {
			className: () => {
				return [ 'search-button' ];
			},
		},
		[ ElementsEnum.INPUT ]: {
			className: () => {
				return [ 'search-input' ];
			},
		},
	};
};

const computed = ( dataHelper ) => {
	const layout = dataHelper.getProp( 'layout', '' );
	const buttonType = dataHelper.getProp( 'buttonType' );
	const showButton = 'inputAndButton' === layout;
	const showButtonIcon = 'icon' === dataHelper.getProp( 'buttonType' );

	return {
		layout,
		buttonType,
		inputPlaceholder: dataHelper.getAttribute( 'placeholderText', '' ),
		buttonText: dataHelper.getProp( 'buttonText', '' ),
		icon: dataHelper.getAttribute( 'iconName', '' ),
		showInput: true,
		showButton,
		showButtonIcon,
	};
};

const SearchFormCompose = compose(
	withColibriData( computed ),
	withStyledElements( stylesMapper )
);

const SearchForm = SearchFormCompose( Component );

export { SearchForm };
