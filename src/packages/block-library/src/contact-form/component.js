import { compose } from '@wordpress/compose';

import {
	encodeShortcodeData,
	withColibriDataAutoSave,
	withIsSelected,
	withStyledElements,
} from '@kubio/core';
import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import _ from 'lodash';
import { EditorShortcode } from '../common/components/editor-shortcode';
import { updateFieldsPreviewValue } from '../common/form-block';
import { FormPlaceholder } from './components/form-placeholder';
import { FORM_TYPES, getFormType } from './config';
import { ElementsEnum } from './elements';

const noticesMessages = {
	error: __( 'This is a error preview text.', 'kubio' ),
	info: __( 'This is a info preview text.', 'kubio' ),
	success: __( 'This is a success preview text.', 'kubio' ),
};

const noticesClassesCF7 = {
	error: 'wpcf7-mail-sent-ng',
	info: 'wpcf7-dummy-info',
	success: 'wpcf7-mail-sent-ok',
};

const noticesClassesForminator = {
	error: 'forminator-error',
	info: 'forminator-loading',
	success: 'forminator-success',
};

const preventFormSubmit = ( e ) => {
	e.preventDefault();
	e.stopPropagation();
};

const Component = ( props ) => {
	const { computed, StyledElements, dataHelper } = props;
	const { shortcode, shortcodeTag, noticeCurrentState, onShortcodeUpdate } =
		computed;
	const nodeRef = useRef( null );

	const onRefresh = () => {
		onShortcodeUpdate( nodeRef );
		const node = nodeRef.current;
		const form = node?.querySelector( 'form' );
		if ( form ) {
			form.addEventListener( 'submit', preventFormSubmit );
		}
	};

	useEffect( () => {
		if ( shortcode.value ) {
			onShortcodeUpdate( nodeRef );
		}
	}, [ noticeCurrentState ] );

	return (
		<StyledElements.FormWrapper>
			{ shortcode.value && (
				<StyledElements.FormContainer ref={ nodeRef }>
					<EditorShortcode
						shortcode={ shortcodeTag }
						onRefresh={ onRefresh }
					/>
				</StyledElements.FormContainer>
			) }
			{ ! shortcode.value && (
				<FormPlaceholder dataHelper={ dataHelper } />
			) }
		</StyledElements.FormWrapper>
	);
};

const stylesMapper = ( { computed } = {} ) => {
	const { useShortcodeStyle } = computed;
	return {
		[ ElementsEnum.FORM_CONTAINER ]: {
			disableStyleClasses: useShortcodeStyle,
			className: () => {
				const classes = [];
				if ( ! useShortcodeStyle ) {
					classes.push( 'kubio-use-style' );
				} else {
					classes.push( 'kubio-no-style' );
				}
				return classes;
			},
		},
		[ ElementsEnum.FORM_WRAPPER ]: {
			disableStyleClasses: useShortcodeStyle,
		},
	};
};

const useComputed = ( dataHelper ) => {
	const useShortcodeStyle = dataHelper.getAttribute( 'useShortcodeStyle' );

	const shortcode = dataHelper.getAttribute( 'shortcode', '' );
	const formType = useMemo( () => {
		return getFormType( shortcode );
	}, [ shortcode ] );

	const swapCF7NoticeState = ( nodeDom, newState ) => {
		const notice = nodeDom.querySelector( '.wpcf7-response-output' );
		if ( ! notice ) {
			return;
		}
		notice.classList.remove( 'wpcf7-display-none' );

		_.each( noticesClassesCF7, ( className ) => {
			notice.classList.remove( className );
		} );

		if ( noticesClassesCF7[ newState ] ) {
			notice.classList.add( noticesClassesCF7[ newState ] );
		}

		if ( noticesMessages[ newState ] ) {
			notice.innerText = noticesMessages[ newState ];
		}
	};
	const swapWPFormsNoticeState = ( nodeDom, newState ) => {
		if ( newState === 'success' ) {
			nodeDom
				.querySelector( '.wpforms-container' )
				.classList.toggle( 'h-hidden', true );
			nodeDom
				.querySelector( '.wpforms-confirmation-container-full' )
				.classList.toggle( 'h-hidden', false );
		} else {
			nodeDom
				.querySelector( '.wpforms-container' )
				.classList.toggle( 'h-hidden', false );
			nodeDom
				.querySelector( '.wpforms-confirmation-container-full' )
				.classList.toggle( 'h-hidden', true );
		}
	};

	const removeForminatorValidationErrors = ( nodeDom ) => {
		const requiredInputs = nodeDom.querySelectorAll(
			'.forminator-error-message'
		);
		Array.prototype.forEach.call( requiredInputs, function ( node ) {
			node.parentNode.removeChild( node );
		} );
	};

	const swapForminatorNoticeState = ( nodeDom, newState ) => {
		const notice = nodeDom.querySelector( '.forminator-response-message' );
		if ( ! notice ) {
			return;
		}
		notice.classList.add( 'h-visible' );

		_.each( noticesClassesForminator, ( className ) => {
			notice.classList.remove( className );
		} );

		if ( noticesClassesForminator[ newState ] ) {
			notice.classList.add( noticesClassesForminator[ newState ] );
		}

		if ( noticesMessages[ newState ] ) {
			notice.innerText = noticesMessages[ newState ];
		}

		removeForminatorValidationErrors( nodeDom );

		if ( newState === 'error' ) {
			const requiredInputs = nodeDom.querySelectorAll(
				'[aria-required=true]'
			);
			requiredInputs.forEach( ( input ) => {
				const errorSpan = document.createElement( 'span' );
				errorSpan.innerText = __( 'Validation error sample', 'kubio' );
				errorSpan.classList.add( 'forminator-error-message' );
				input.parentNode.appendChild( errorSpan );
			} );
		}
	};

	const swapNoticeState = ( nodeDom, newState ) => {
		switch ( formType ) {
			case FORM_TYPES.CONTACT_FORM_7:
				swapCF7NoticeState( nodeDom, newState );
				break;
			case FORM_TYPES.FORMINATOR:
				swapForminatorNoticeState( nodeDom, newState );
				break;
			case FORM_TYPES.WP_FORM:
				swapWPFormsNoticeState( nodeDom, newState );
				break;
		}
	};

	const shortcodeTag = {
		tag: 'kubio_contact_form',
		attrs: {
			named: {
				use_shortcode_style: useShortcodeStyle ? 1 : 0,
				shortcode: encodeShortcodeData( shortcode ),
			},
		},
	};

	const currentState = dataHelper.getContextProp( 'currentState' );
	const noticeCurrentState = _.get( currentState, 'notice' );
	const buttonCurrentState = _.get( currentState, 'button' );
	const fieldsCurrentState = _.get( currentState, 'fields' );

	const onShortcodeUpdate = ( nodeRef ) => {
		if ( useShortcodeStyle ) {
			return;
		}
		const nodeDom = nodeRef?.current;
		if ( ! nodeDom ) {
			return;
		}

		updateFieldsPreviewValue( nodeRef );

		try {
			swapNoticeState( nodeDom, noticeCurrentState );
		} catch ( e ) {}
	};

	return {
		shortcode: dataHelper.useAttributePath( 'shortcode' ),
		shortcodeTag,
		useShortcodeStyle,
		onShortcodeUpdate,
		noticeCurrentState,
		buttonCurrentState,
		fieldsCurrentState,
	};
};

const ContactFormCompose = compose(
	withColibriDataAutoSave( useComputed ),
	withStyledElements( stylesMapper ),
	withIsSelected
);

const ContactForm = ContactFormCompose( Component );

export { ContactForm };
