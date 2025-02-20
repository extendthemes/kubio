import { CanvasIcon } from '@kubio/controls';
import {
	withColibriData,
	withRedirectSelectionToParent,
	withStyledElements,
} from '@kubio/core';
import { compose } from '@wordpress/compose';
import classnames from 'classnames';
import { useTabContext } from '../../context';
import { ElementsEnum } from './elements';

const Component = ( { context, StyledElements } ) => {
	const { title, iconEnabled, id } = context;
	const { setCurrentTabClientId, currentTabClientId, selectTabBlock } =
		useTabContext();

	const onMouseDown = ( event ) => {
		event.preventDefault();
		event.stopPropagation();
		setCurrentTabClientId( () => {
			return id;
		} );
		selectTabBlock();
	};

	const isActive = currentTabClientId === id;

	return (
		<StyledElements.Link
			onMouseDown={ onMouseDown }
			className={ classnames( {
				'h-custom-active-state': isActive,
				'h-tabs-navigation-active-item': isActive,
			} ) }
		>
			<StyledElements.Icon
				tag={ CanvasIcon }
				shouldRender={ iconEnabled }
			/>
			{ !! title && <StyledElements.Text>{ title }</StyledElements.Text> }
		</StyledElements.Link>
	);
};

const stylesMapper = ( { computed } ) => {
	const { context } = computed;
	const { slug, iconName } = context;
	return {
		[ ElementsEnum.LINK ]: {
			tag: 'a',
			href: () => {
				return `#${ slug }`;
			},
			'data-slug': slug,
		},
		[ ElementsEnum.ICON ]: {
			name: iconName,
		},
	};
};

const computed = ( dataHelper, ownProps ) => {
	const { context } = ownProps;
	return {
		context,
	};
};

const TabItemCompose = compose(
	withColibriData( computed ),
	withStyledElements( stylesMapper ),
	withRedirectSelectionToParent()
);

const TabNavigationItem = TabItemCompose( Component );

export { TabNavigationItem };
