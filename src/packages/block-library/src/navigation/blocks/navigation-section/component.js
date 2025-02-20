import { TemplatePartOverlay } from '@kubio/controls';
import {
	composeBlockWithStyle,
	refreshOnParentChange,
	useAncestorContext,
	useDeepCallback,
	useOwnerDocumentContext,
	withColibriDataAutoSave,
	withContainerBase,
	withRedirectSelectionToParent,
	withStyledElements,
} from '@kubio/core';
import {
	compose,
	createHigherOrderComponent,
	useDebounce,
} from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useLayoutEffect, useMemo, useRef } from '@wordpress/element';
import { isFunction } from 'lodash';
import NamesOfBlocks from '../../../blocks-list';
import { useKubioInnerBlockProps } from '../../../common/hooks/use-kubio-inner-block-props';
import {
	SectionOptions,
	useSectionsOptionsProps,
} from '../../../section/components/section-options';
import {
	animationConfig,
	navMenuItems,
	StickyStartAtValues,
	WidthTypesClasses,
	WidthTypesEnum,
} from '../../config';
import { NavigationContext } from '../../hooks';
import { NavigationElementsEnum } from '../navigation/elements';
import { useNavigationResize } from '../navigation/resize-hook';
import { SectionElementsEnum } from './elements';
import classnames from 'classnames';

const ALLOWED_BLOCKS = [
	NamesOfBlocks.NAVIGATION_ITEMS,
	NamesOfBlocks.NAVIGATION_STICKY_ITEMS,
];

const BLOCKS_TEMPLATE = [
	composeBlockWithStyle( NamesOfBlocks.NAVIGATION_ITEMS, {
		attributes: {},
	} ),
];

const useStickyDetection = ( sticky, { ancestor, setAncestor } ) => {
	const { ownerDocument } = useOwnerDocumentContext();

	const scrollContainer = useMemo( () => {
		if ( ! ownerDocument ) {
			return null;
		}

		let container;
		// eslint-disable-next-line no-undef
		if ( ownerDocument.isSameNode( top.document ) ) {
			container = ownerDocument.querySelector(
				'.edit-site-visual-editor'
			);
		} else {
			/**
			 * 	Moved the container to body because when on it's on the document scroll listener does not run on firefox anymore.
			 * 	It could be related to the createPopper library because i noticed other scroll listeners on the document that
			 * 	come from popperJs. The scroll listener seem to work ok when on body. Maybe we shuld further investigate
			 * 	why it did not run only on firefox when listener was added on the document
			 * 	import { createPopper } from '@popperjs/core';
			 *
			 * 	Added both ownerDocument and body as contaiener because scroll events are not registered for body on chrome
			 * 	and firefox does not register scroll events on ownerDocument. So we use both of them as a workaround because
			 * 	only one will actually work. The one that will work will depend on the browser
			 */
			container = [ ownerDocument.body, ownerDocument ];
		}
		return container;
	}, [ ownerDocument ] );

	const scrollNode = useMemo( () => {
		if ( ! ownerDocument ) {
			return null;
		}

		return ownerDocument.querySelector( '.wp-block-kubio-header' );
	}, [ ownerDocument ] );

	const handleScroll = useDebounce(
		useDeepCallback( () => {
			if ( ! scrollContainer ) {
				return;
			}

			let container;
			if ( Array.isArray( scrollContainer ) ) {
				container = scrollContainer[ 0 ];
			} else {
				container = scrollContainer;
			}

			if (
				! container ||
				( ! ancestor && ! isFunction( setAncestor ) )
			) {
				return;
			}

			const clientRect = scrollNode && scrollNode.getBoundingClientRect();
			const scrollOffset =
				sticky?.startAfterNode?.enabled && scrollNode
					? scrollNode.offsetTop + clientRect.height
					: 0;

			const scrollTop =
				container?.scrollTop || container?.defaultView?.scrollY;

			if ( scrollTop > scrollOffset ) {
				if ( ancestor !== 'sticky' ) setAncestor( 'sticky' );
			} else if ( ancestor !== '' ) {
				setAncestor( '' );
			}

			return () => {
				setAncestor( '' );
			};
		}, [ scrollContainer, ancestor, scrollNode ] ),
		100
	);

	useLayoutEffect( () => {
		if ( scrollContainer && sticky ) {
			handleScroll();
			if ( Array.isArray( scrollContainer ) ) {
				scrollContainer.forEach( ( container ) => {
					container.addEventListener( 'scroll', handleScroll );
				} );
			} else {
				scrollContainer.addEventListener( 'scroll', handleScroll );
			}

			return () => {
				if ( ! scrollContainer ) {
					return;
				}
				if ( Array.isArray( scrollContainer ) ) {
					scrollContainer.forEach( ( container ) => {
						container.removeEventListener( 'scroll', handleScroll );
					} );
				} else {
					scrollContainer.removeEventListener(
						'scroll',
						handleScroll
					);
				}
			};
		}
	}, [ scrollContainer, sticky, handleScroll ] );
};

const Component = ( props ) => {
	const { StyledElements, Separators, Background, computed, dataHelper } =
		props;
	const {
		enableAnimation,
		animationName,
		duration,
		overlap,
		stickyPadding,
		isStickyEnabled,
	} = computed;
	const navigationDataHelper = dataHelper.withParent();
	const innerBlockProps = useKubioInnerBlockProps(
		{},
		{
			renderAppender: false,
			templateLock: false,
			template: BLOCKS_TEMPLATE,
			allowedBlocks: ALLOWED_BLOCKS,
		}
	);

	const { rootClientId } = useSelect( ( select ) => {
		const { getBlockRootClientId } = select( 'core/block-editor' );
		return {
			rootClientId: getBlockRootClientId( dataHelper?.clientId ),
		};
	} );

	const navRef = useRef();
	useNavigationResize( navRef, overlap );

	const { sectionOptionsProps, containerProps } = useSectionsOptionsProps( {
		menuItems: navMenuItems,
	} );

	const { ancestor, setAncestor } = useAncestorContext();

	const showSticky = isStickyEnabled && ancestor === 'sticky';
	const sticky = useMemo(
		() =>
			isStickyEnabled
				? stickyExport( {
						enableAnimation,
						animationName,
						animationDuration: duration,
				  } )
				: false,
		[ isStickyEnabled, enableAnimation, animationName, duration ]
	);

	useStickyDetection( sticky, { ancestor, setAncestor } );

	let classes = [];
	if ( showSticky ) {
		const animation = [];
		if ( sticky.animations.enabled ) {
			animation.push(
				animationConfig.inOutAnimations.byName[ sticky.animations.name ]
					.IN
			);
		}
		classes = classes.concat( [ 'h-navigation_sticky' ], animation );
	}

	return (
		<>
			<StyledElements.Nav
				ref={ navRef }
				{ ...containerProps }
				className={ classnames( classes ) }
			>
				<SectionOptions
					{ ...sectionOptionsProps }
					dataHelper={ navigationDataHelper }
				/>
				<TemplatePartOverlay
					templatePart="header"
					clientId={ rootClientId }
					from="navigation"
					isNavigation={ true }
					initialLockOverlay={ false }
					isStickyNav={ showSticky }
					stickyPadding={ stickyPadding }
				>
					<Background />
					<Separators />
					<StyledElements.NavSection { ...innerBlockProps } />
				</TemplatePartOverlay>
			</StyledElements.Nav>
			<div className={ 'h-navigation-placeholder' } />
		</>
	);
};

const useStylesMapper = ( props = {} ) => {
	const { computed = {} } = props;

	return {
		[ SectionElementsEnum.NAVIGATION_SECTION ]: {
			className: () => {
				const { widthType = WidthTypesEnum.BOXED } = computed;
				const classes = [];
				if ( WidthTypesClasses[ widthType ] ) {
					classes.push( WidthTypesClasses[ widthType ] );
				}
				return classes;
			},
		},
	};
};

const stickyExport = ( {
	enableAnimation,
	animationName,
	animationDuration,
} ) => {
	return {
		prepare: false,
		startAfterNode: {
			enabled: enableAnimation,
		},
		animations: {
			enabled: enableAnimation,
			duration: animationDuration,
			name: animationName,
		},
	};
};

const useComputed = ( dataHelper, ownProps ) => {
	const navigationHelper = dataHelper.withParent();

	const noAncestor = {
		ancestor: '',
	};

	const stickyStartAt = navigationHelper.getProp(
		'stickyStartAt',
		'',
		noAncestor
	);
	const enableAnimation =
		stickyStartAt === StickyStartAtValues.AFTER_HERO ? true : false;

	const animationName = navigationHelper.getProp(
		'animation.name',
		'',
		noAncestor
	);

	const duration = navigationHelper.getStyle( 'animation.duration.value', 0, {
		media: 'desktop',
		styledComponent: NavigationElementsEnum.NAVIGATION_CONTAINER,
		...noAncestor,
	} );

	const isStickyEnabled = navigationHelper.getProp(
		'sticky',
		false,
		noAncestor
	);
	const stickyPadding = navigationHelper.getStyle( 'padding', {
		styledComponent: NavigationElementsEnum.NAVIGATION,
		ancestor: 'sticky',
	} );

	return {
		overlap: navigationHelper.getProp( 'overlap', false, noAncestor ),
		verticalAlignByMedia: navigationHelper.getPropByMedia(
			'verticalAlign',
			{},
			noAncestor
		),
		widthType: navigationHelper.getProp( 'width', undefined, noAncestor ),
		isStickyEnabled,
		enableAnimation,
		duration,
		animationName,
		stickyPadding,
	};
};

const NavigationCompose = compose(
	createHigherOrderComponent( ( WrappedComponent ) => ( ownProps ) => {
		const { clientId } = ownProps;
		const { children } = useSelect( ( select ) => {
			const { getBlockOrder } = select( 'core/block-editor' );
			return { children: getBlockOrder( clientId ) };
		} );
		const value = useMemo( () => {
			return {
				sameLayout: children.length === 1,
			};
		}, [ children.length ] );

		return (
			<NavigationContext.Provider value={ value }>
				<WrappedComponent { ...ownProps } />
			</NavigationContext.Provider>
		);
	} ),
	refreshOnParentChange(),
	withColibriDataAutoSave( useComputed ),
	withStyledElements( useStylesMapper ),
	withContainerBase(),
	withRedirectSelectionToParent()
);

const Navigation = NavigationCompose( Component );
export { Navigation };
