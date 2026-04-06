import { CanvasIcon } from '@kubio/controls';
import {
	withColibriDataAutoSave,
	withRedirectSelectionToParent,
	withStyledElements,
} from '@kubio/core';
import { compose } from '@wordpress/compose';
import { useCallback, useRef } from '@wordpress/element';
import classNames from 'classnames';
import _ from 'lodash';
import { useKubioInnerBlockProps } from '../../../common/hooks/use-kubio-inner-block-props';
import { useAccordionContext } from '../../context';
import { ElementsEnum } from './elements';

const Component = ( { computed, StyledElements } ) => {
	const { title, clientId, openByDefault } = computed;
	const { setActiveItem, currentAccordionSlugs } = useAccordionContext();
	const ref = useRef();

	const innerBlocksProps = useKubioInnerBlockProps(
		{ ref },
		{
			templateLock: false,
		}
	);

	const onClick = useCallback( () => {
		setActiveItem( clientId );
	}, [ setActiveItem ] );

	const isActive = currentAccordionSlugs.includes( clientId );

	return (
		<StyledElements.Outer>
			<StyledElements.Title
				onClick={ onClick }
				className={ classNames( {
					'accordion-active': isActive,
					'h-custom-active-state': isActive,
				} ) }
			>
				<StyledElements.IconNormal tag={ CanvasIcon } />
				<StyledElements.IconActive tag={ CanvasIcon } />
				<StyledElements.TitleText>{ title }</StyledElements.TitleText>
			</StyledElements.Title>
			<StyledElements.Content { ...innerBlocksProps } />
		</StyledElements.Outer>
	);
};

const stylesMapper = ( { computed } = {} ) => {
	const {
		clientId,
		originalSlug,
		normalIcon,
		activeIcon,
		openByDefault,
		iconPosition,
	} = computed;
	const getIconPositionClass = () => {
		return `h-accordion-item-title-icon--${ iconPosition }`;
	};
	return {
		[ ElementsEnum.CONTENT ]: {
			// id: () => {
			// 	return clientId;
			// },
		},
		[ ElementsEnum.TITLE ]: {
			tag: 'a',
			href: () => {
				return `#${ clientId }`;
			},
			'data-open-by-default': () => {
				return openByDefault + '';
			},
			'data-slug': originalSlug,
		},
		[ ElementsEnum.ICON_NORMAL ]: {
			name: () => {
				return normalIcon;
			},
			className: () => {
				return getIconPositionClass();
			},
		},
		[ ElementsEnum.ICON_ACTIVE ]: {
			name: () => {
				return activeIcon;
			},
			className: () => {
				return getIconPositionClass();
			},
		},
	};
};

const computed = ( dataHelper, ownProps ) => {
	const { context = {} } = ownProps;
	const { normalIcon, activeIcon, iconPosition } = context;
	return {
		// slug: _.get(dataHelper, 'sharedData.id'),
		clientId: _.get( dataHelper, 'clientId' ),
		originalSlug: _.get( dataHelper, 'localData.slug' ),
		title: dataHelper.getAttribute( 'title' ),
		openByDefault: dataHelper.getAttribute( 'openByDefault' ),
		normalIcon,
		activeIcon,
		iconPosition,
	};
};

const AccordionItemCompose = compose(
	withColibriDataAutoSave( computed ),
	withStyledElements( stylesMapper ),
	withRedirectSelectionToParent( { skipKubioEditorCheck: true } )
);

const AccordionItem = AccordionItemCompose( Component );

export { AccordionItem };
