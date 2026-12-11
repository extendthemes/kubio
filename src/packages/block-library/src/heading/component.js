import { LinkWrapper } from '@kubio/controls';
import {
	useBlockElementProps,
	useUndoTrapDispatch,
	withColibriDataAutoSave,
	withDispatchWpBLock,
	withIsSelected,
	withStyledElements,
} from '@kubio/core';
import { defaultRichTextFormats, linkFormat } from '@kubio/format-library';
import { useInheritedTextAlign } from '@kubio/global-data';
import { RichText, useBlockProps } from '@wordpress/block-editor';
import { compose } from '@wordpress/compose';
import { useCallback, useEffect, useMemo, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import _ from 'lodash';
import { onReplaceFactory } from '../text/on-replace-factory';
import { getFancyHtml } from './computed';
import { getTagName, getTagNameLevel } from './config';
import { ElementsEnum } from './elements';
import { withFancyTitle } from './with-fancy-title';

const allowedFormats = [ ...defaultRichTextFormats, linkFormat.name ];

const HeadingComponent = ( props ) => {
	const {
		name,
		computed,
		StyledElements,
		mergeBlocks,
		isDynamicContent = false,
		children,
		showRichText = true,
		fancyOnMouseEnter = _.noop,
		fancyOnMouseMove = _.noop,
		attributes,
		clientId,
		isSelected,
	} = props;
	const {
		content,
		link,
		htmlContent,
		headerType,
		shouldUpdateHeaderAttribute,
		level,
	} = computed;

	const richTextRef = useRef( null );

	// the block's styleRef on its element ( like the WrapperStyledElement blocks ): the style manager orders the shared
	// rules by the document order of data-kubio-style-ref
	const blockProps = useBlockProps( {
		...useBlockElementProps( ElementsEnum.TEXT, {
			'data-kubio': name,
			'data-kubio-style-ref': attributes?.kubio?.styleRef,
		} ),
		onMouseEnter: fancyOnMouseEnter,
		onMouseMove: fancyOnMouseMove,
	} );

	const applyUndoTrap = useUndoTrapDispatch();
	useEffect( () => {
		if ( shouldUpdateHeaderAttribute ) {
			applyUndoTrap(
				// transfom the set into a promise so we can properly trap the undo
				() =>
					new Promise( ( resolve ) => {
						headerType.onChange( level );
						setTimeout( resolve, 10 ); // delay the resolve to allow the store change
					} )
			);
		}
	}, [ applyUndoTrap, headerType, level, shouldUpdateHeaderAttribute ] );

	const onReplace = useMemo(
		() => onReplaceFactory( { attributes, name, clientId } ),
		[ attributes, name, clientId ]
	);

	const onRemove = useCallback( () => onReplace( [] )(), [ onReplace ] );

	let richContent = null;

	if ( ! isDynamicContent ) {
		let richContentBlockProps = {
			onChange: content.onChange,
			onMerge: mergeBlocks,
			onRemove,
			value: content.value,
			tagName: 'div',
			placeholder: __( 'Write heading…', 'kubio' ),
			allowedFormats,
		};

		richContentBlockProps = showRichText
			? richContentBlockProps
			: {
					...richContentBlockProps,
					style: { display: 'none' },
			  };

		richContent = (
			<RichText
				ref={ richTextRef }
				identifier="content"
				{ ...richContentBlockProps }
			/>
		);
	}

	useEffect( () => {
		if ( isDynamicContent || ! isSelected ) {
			return;
		}

		if ( showRichText && richTextRef.current ) {
			richTextRef.current.focus();
		}
	}, [ showRichText, isDynamicContent, isSelected ] );

	return (
		<>
			<LinkWrapper className={ 'd-block h-link' } link={ link }>
				{ isDynamicContent && children }
				{ ! isDynamicContent && (
					<StyledElements.Text { ...blockProps }>
						{ ! showRichText && (
							<div
								dangerouslySetInnerHTML={ {
									__html: htmlContent,
								} }
							/>
						) }
						{ richContent }
					</StyledElements.Text>
				) }
			</LinkWrapper>
		</>
	);
};

const stylesMapper = ( { computed } = {} ) => {
	return {
		[ ElementsEnum.TEXT ]: {
			tag: computed?.tagName,
		},
	};
};

const useComputed = ( dataHelper, ownProps ) => {
	const { isSelected } = ownProps;
	const defaultTextAlign = useInheritedTextAlign( dataHelper );

	const contentData = dataHelper.useAttributePath( 'content' );

	const onContentChange = useCallback( contentData.onChange, [
		dataHelper?.sharedData?.hash,
	] );

	const content = {
		value: contentData.value.replaceAll( '\\n', '<br>' ),
		onChange: onContentChange,
	};

	const fancy = dataHelper.getProp( 'fancy' );
	const fancyRotatingWords = dataHelper.usePropPath(
		'fancy.fancyRotatingWords'
	);
	const fancyData = {
		content: content.value,
		fancy,
	};

	let htmlContent = useMemo( () => {
		return getFancyHtml( fancyData );
	}, [ isSelected, fancyData ] );

	if ( ! htmlContent ) {
		htmlContent = __( 'Write heading…', 'kubio' );
	}

	const tagName = getTagName( dataHelper );

	const tagLevelProp = dataHelper.getProp( 'level', false, {
		media: 'desktop',
	} );

	return {
		isSelected,
		content,
		htmlContent,
		tagName,
		fancy,
		headerType: dataHelper.usePropPath( 'level', { media: 'desktop' } ),
		link: dataHelper.getAttribute( 'link' ),
		textAlign: dataHelper.useStylePath( 'textAlign', {}, defaultTextAlign ),
		shouldUpdateHeaderAttribute: tagLevelProp !== parseInt( tagLevelProp ),
		level: getTagNameLevel( dataHelper ),
		fancyRotatingWords,
	};
};

const HeadingCompose = compose(
	withIsSelected,
	withColibriDataAutoSave( useComputed ),
	withStyledElements( stylesMapper ),
	withDispatchWpBLock,
	withFancyTitle
);

const Heading = HeadingCompose( HeadingComponent );
export { Heading };
