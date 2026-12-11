import { compose, createHigherOrderComponent } from '@wordpress/compose';

import { LinkConfig } from '@kubio/controls';
import {
	useOwnerDocumentContext,
	useRootElementContext,
	withColibriDataAutoSave,
	withRedirectSelectionToParentCondition,
	withStyledElements,
} from '@kubio/core';
import { useDispatch, useSelect } from '@wordpress/data';
import { createPortal, useCallback, useEffect } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { properties } from './config';
import { ElementsEnum } from './elements';

const { getLinkAttributes } = LinkConfig;

import { useSessionProp } from '@kubio/editor-data';
import { useEntityBlockEditor } from '@wordpress/core-data';
import { Path, SVG } from '@wordpress/primitives';
import { get } from 'lodash';
import NamesOfBlocks from '../blocks-list';
import { useKubioInnerBlockProps } from '../common/hooks/use-kubio-inner-block-props';
import { Component } from '../link/component';

const mapPropsToElements = ( { computed } = {} ) => {
	return {
		[ ElementsEnum.ICON ]: {
			name: computed?.icon?.name,
		},
		[ ElementsEnum.LINK ]: {
			// ...computed?.linkAttributes,
		},
	};
};

const computed = ( dataHelper ) => {
	const link = dataHelper.getAttribute( 'link' );
	const linkAttributes = getLinkAttributes( link );

	const icon = dataHelper.getAttribute( 'icon' );
	const iconEnabled = dataHelper.getProp( 'showIcon' );
	const iconPosition = dataHelper.getProp( 'iconPosition' );
	const iconPositionValues = properties.iconPosition.values;
	const showBeforeIcon =
		iconEnabled && iconPosition === iconPositionValues.BEFORE;
	const showAfterIcon =
		iconEnabled && iconPosition === iconPositionValues.AFTER;
	return {
		link,
		icon,
		showBeforeIcon,
		showAfterIcon,
		text: dataHelper.getAttribute( 'text' ),
		linkAttributes,
	};
};

const ButtonActionPopup = ( {
	postId,
	dataHelper,
	buttonClientId,
	blockNameToSelect,
} ) => {
	const [ blocks, onInput, onChange ] = useEntityBlockEditor(
		'postType',
		'kubio_recommend_page',
		{ id: postId }
	);

	const { selectBlock } = useDispatch( 'core/block-editor' );

	const hidePopup = useCallback( () => {
		dataHelper.setSessionProp( 'viewRecommendationPage', false );
		selectBlock( buttonClientId );
	}, [ buttonClientId, dataHelper, selectBlock ] );
	const { ownerDocument } = useOwnerDocumentContext();
	const props = useKubioInnerBlockProps(
		{},
		{
			value: blocks,
			onInput,
			onChange,
			__experimentalLayout: {
				type: 'default',
			},
		}
	);

	useEffect( () => {
		const onAutoSelectPrimaryBlock = () => {
			if ( ! blockNameToSelect ) {
				return;
			}

			//the block ids are different from i give to the kubioInnerBlocksProps. So i search in the html
			const blockNode = ownerDocument?.querySelector?.(
				`.kubio-recommendation-page-iframe__content [data-kubio="${ blockNameToSelect }"]`
			);
			if ( ! blockNode ) {
				return;
			}

			const clientIdToSelect = blockNode.getAttribute( 'data-block' );
			if ( ! clientIdToSelect ) {
				return;
			}
			selectBlock( clientIdToSelect );
		};
		setTimeout( () => {
			onAutoSelectPrimaryBlock();
		}, 0 );
	}, [ blockNameToSelect, ownerDocument, selectBlock ] );

	return (
		<div className="kubio-recommendation-page-iframe__wrapper kubio-recommendation-page-iframe__wrapper--is-visible">
			<span
				role="button"
				tabIndex={ 0 }
				aria-label={ __( 'Close', 'kubio' ) }
				onClick={ hidePopup }
				onKeyDown={ ( event ) => {
					if ( event.key === 'Enter' || event.key === ' ' ) {
						event.preventDefault();
						hidePopup();
					}
				} }
				className="kubio-recommendation-page-iframe__close"
			>
				<SVG xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
					<Path d="M342.6 150.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192 210.7 86.6 105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L146.7 256 41.4 361.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192 301.3 297.4 406.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.3 256 342.6 150.6z" />
				</SVG>
			</span>
			<div className="kubio-recommendation-page-iframe__content">
				<div { ...props } />
			</div>
		</div>
	);
};

const ButtonCompose = compose(
	withColibriDataAutoSave( computed ),
	withStyledElements( mapPropsToElements ),
	createHigherOrderComponent(
		( WrappedComponent ) => ( ownProps ) => {
			const { clientId, withToolbar, attributes } = ownProps;
			const { getBlockParents, getBlock } =
				useSelect( 'core/block-editor' );
			const parents = getBlockParents( clientId );
			const lastParent = getBlock( parents[ parents.length - 1 ] );

			const hasVideoParent = lastParent?.name === NamesOfBlocks.VIDEO;

			let recommendationPageId = null;
			const [ sessionShowRecommendationPage ] = useSessionProp(
				ownProps.clientId,
				'viewRecommendationPage',
				false
			);

			const element = useRootElementContext();
			const linkType = get( attributes, 'linkType', null );

			const showToolbarLinkButton = linkType === 'link';

			let blockNameToSelect = null;

			switch ( linkType ) {
				case 'fluent-booking':
					blockNameToSelect = 'kubio/shortcode';
					recommendationPageId = get(
						attributes,
						'recommendation.fluentBooking.recommendationPageId',
						null
					);
					break;
				case 'contact-form':
					blockNameToSelect = 'kubio/contact';
					recommendationPageId = get(
						attributes,
						'recommendation.contactForm.recommendationPageId',
						null
					);
					break;
			}

			let popupJSX = <></>;

			if (
				!! element &&
				!! recommendationPageId &&
				!! sessionShowRecommendationPage
			) {
				popupJSX = (
					<ButtonActionPopup
						postId={ recommendationPageId }
						dataHelper={ ownProps.dataHelper }
						buttonClientId={ clientId }
						blockNameToSelect={ blockNameToSelect }
					/>
				);
			}

			return (
				<>
					<WrappedComponent
						{ ...ownProps }
						withToolbar={ withToolbar && ! hasVideoParent }
						showToolbarLinkButton={ showToolbarLinkButton }
					/>
					{ !! element && createPortal( popupJSX, element ) }
				</>
			);
		},
		'checkParent'
	),
	withRedirectSelectionToParentCondition( [ NamesOfBlocks.DOWN_ARROW ], {
		skipKubioEditorCheck: true,
	} )
);

const Button = ButtonCompose( Component );
const ButtonSave = ButtonCompose( Component );
export { Button, ButtonSave };
