import { withKubioDataAndStyle } from '@kubio/core';
import { BlockContextProvider } from '@wordpress/block-editor';
import { Button } from '@wordpress/components';
import { compose } from '@wordpress/compose';
import { useDispatch, useRegistry } from '@wordpress/data';
import { useEffect, useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { Column } from '../../../column/component';
import { Content } from '../../../column/inspector/content';
import { Style } from '../../../column/inspector/style';
import { useQueryContext } from '../../query-content-provider';
import { LoopItemToolbar } from './toolbar';

const ComponentOverlay = ( {
	isEditingTemplate,
	toggleIsEditingTemplate,
	slug,
} ) => {
	const onClick = ( event ) => {
		event.preventDefault();
		event.stopPropagation();
		toggleIsEditingTemplate( slug );
	};

	return (
		! isEditingTemplate && (
			<div className="kubio-loop-item-overlay-wrapper">
				<div className="kubio-loop-item-overlay" />
				<div className="kubio-loop-item-overlay-controls">
					<Button isPrimary onClick={ onClick }>
						{ __( 'Edit item template', 'kubio' ) }
					</Button>
				</div>
			</div>
		)
	);
};

const Component = ( props ) => {
	const { attributes, isSelected } = props;
	const { slug } = attributes;
	const {
		entities,
		isEditingTemplate,
		toggleIsEditingTemplate,
		selectLoopBlock,
		loopLayoutByMedia,
	} = useQueryContext();

	const registry = useRegistry();
	const blockEditorSelect = registry.select( 'core/block-editor' );
	const currentBlockIndex = blockEditorSelect.getBlockIndex(
		props.clientId,
		blockEditorSelect.getBlockRootClientId( props.clientId )
	);
	const blockContext = useMemo( () => {
		const entity = entities?.[ currentBlockIndex ];
		if ( entity ) {
			return {
				...entity,
				postType: entity.type,
				postId: entity.id,
			};
		}

		return {};
	}, [ entities ] );

	// in preview this works only on the list registry
	const { clearSelectedBlock } = useDispatch( 'core/block-editor' );

	const containerClass = useMemo( () => {
		if ( ! isEditingTemplate ) {
			return 'kubio-loop-item-editor-preview';
		}

		if ( isEditingTemplate && isEditingTemplate !== slug ) {
			return 'kubio-loop-item-hide';
		}

		return 'kubio-loop-item-edit';
	}, [ isEditingTemplate, slug ] );

	useEffect( () => {
		if ( isSelected && ! isEditingTemplate && selectLoopBlock ) {
			clearSelectedBlock();
			selectLoopBlock();
		}
	}, [ isSelected, isEditingTemplate, selectLoopBlock ] );

	const afterInnerBlocks = useMemo(
		() => (
			<ComponentOverlay
				isEditingTemplate={ isEditingTemplate }
				slug={ slug }
				toggleIsEditingTemplate={ toggleIsEditingTemplate }
			/>
		),
		[ isEditingTemplate, slug ]
	);

	return (
		!! blockContext && (
			<BlockContextProvider
				key={ blockContext?.postId }
				value={ blockContext }
			>
				{ isEditingTemplate && slug === isEditingTemplate && (
					<>
						<LoopItemToolbar
							isEditingTemplate={ isEditingTemplate }
							slug={ slug }
							toggleIsEditingTemplate={ toggleIsEditingTemplate }
						/>
						<Style />
						<Content onlyEqualWidth={ true } canOverlap={ false } />
					</>
				) }
				<Column
					{ ...props }
					// the loop's layout: the column classes follow the loop's items per row and equal width
					rowLayoutByMedia={ loopLayoutByMedia }
					containerClass={ containerClass }
					afterInnerBlocks={ afterInnerBlocks }
				/>
			</BlockContextProvider>
		)
	);
};

const LoopItemEdit = compose( withKubioDataAndStyle() )( Component );

export { LoopItemEdit as edit };
