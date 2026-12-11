import {
	useBlockElementProps,
	withColibriDataAutoSave,
	withDispatchWpBLock,
	withStyledElements,
} from '@kubio/core';

import { RichText, useBlockProps } from '@wordpress/block-editor';
import { getDefaultBlockName } from '@wordpress/blocks';
import { compose } from '@wordpress/compose';
import { useCallback, useMemo, memo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import classnames from 'classnames';
import { isEmpty } from 'lodash';
import { ElementsEnum } from './elements';
import { onReplaceFactory } from './on-replace-factory';
import { Toolbar } from './toolbar';
import {
	defaultRichTextFormats,
	linkFormatInlineOnly,
} from '@kubio/format-library';

const Component = ( props ) => {
	const { children, name, attributes } = props;

	// the block's styleRef on its element ( like the WrapperStyledElement blocks ): the style manager orders the shared
	// rules by the document order of data-kubio-style-ref
	let blockProps = useBlockProps(
		useBlockElementProps( ElementsEnum.TEXT, {
			'data-kubio': name,
			'data-kubio-style-ref': attributes?.kubio?.styleRef,
		} )
	);

	blockProps = useMemo(
		() => ( {
			...blockProps,
			className: classnames( blockProps.className, [
				'kubio-block-wrapper',
			] ),
		} ),
		[ blockProps ]
	);

	return (
		<Component_ { ...props } blockProps={ blockProps }>
			{ children }
		</Component_>
	);
};

const Component_ = memo( ( props ) => {
	const {
		name,
		computed,
		mergeBlocks,
		isDynamic,
		children,
		clientId,
		attributes,
		blockProps,
	} = props;
	const { content } = computed;

	// console.error('text', props, clientId, isSelected);

	const onReplace = useMemo(
		() => onReplaceFactory( { attributes, name, clientId } ),
		[ attributes, name, clientId ]
	);

	// do not debounce text change it impacts the undo
	const onReplaceCbk = useCallback( () => onReplace( [] ), [ onReplace ] );

	// no onSplit: Enter adds a line break, like the Kubio heading ( user, 2026-11-10 ); onReplace stays for the
	// markdown shortcuts and pasting blocks into an empty paragraph

	return (
		<>
			{ ! isDynamic && (
				<>
					<Toolbar />
					<RichText
						identifier="content"
						{ ...blockProps }
						tagName={ 'p' }
						value={ content.value }
						onChange={ content.onChange }
						onMerge={ mergeBlocks }
						onReplace={ onReplace }
						onRemove={ onReplaceCbk }
						aria-label={
							content
								? __( 'Paragraph block', 'kubio' )
								: __( 'Empty paragraph block', 'kubio' )
						}
						placeholder={
							// the default block ( the Kubio editor ) takes the / search, like core's paragraph
							getDefaultBlockName() === name
								? __( 'Type / to choose a block', 'kubio' )
								: __( 'Start writing', 'kubio' )
						}
						__unstableEmbedURLOnPaste
						__unstableAllowPrefixTransformations
						allowedFormats={ [
							...defaultRichTextFormats,
							linkFormatInlineOnly.name,
						] }
						data-empty={ isEmpty( content.value ) }
					/>
				</>
			) }

			{ isDynamic && <p { ...blockProps }>{ children }</p> }
		</>
	);
} );

const stylesMapper = ( { computed } ) => {
	const { isLead, dropCap } = computed;
	return {
		[ ElementsEnum.TEXT ]: {
			className: () => {
				const classes = [];
				if ( isLead ) {
					classes.push( 'h-lead' );
				}
				if ( dropCap ) {
					classes.push( 'has-drop-cap' );
				}
				return classes;
			},
		},
	};
};

const useComputed = ( dataHelper ) => {
	const contentData = dataHelper.useAttributePath( 'content' );

	const onContentChange = useCallback( contentData.onChange, [
		dataHelper?.sharedData?.hash,
	] );

	const content = {
		value: contentData.value,
		onChange: onContentChange,
	};

	return {
		isLead: dataHelper.getProp( 'isLead' ),
		dropCap: dataHelper.getProp( 'dropCap' ),
		content,
	};
};

const TextCompose = compose(
	withColibriDataAutoSave( useComputed ),
	withStyledElements( stylesMapper ),
	withDispatchWpBLock
);

const Text = TextCompose( Component );
export { Text };
