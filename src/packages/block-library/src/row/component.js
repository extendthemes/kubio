import {
	normalizeTemplateLock,
	withColibriDataAutoSave,
	withContainerBase,
	withRemoveOnEmptyInnerBlocks,
	withStyledElements,
} from '@kubio/core';
import { LayoutHelper } from '@kubio/style-manager';
import { compose } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useRef } from '@wordpress/element';
import { isFunction, isUndefined } from 'lodash';
import NamesOfBlocks from '../blocks-list';
import { useKubioInnerBlockProps } from '../common/hooks/use-kubio-inner-block-props';
import { StylesEnum } from './elements';

const ALLOWED_BLOCKS = [ NamesOfBlocks.COLUMN ];

const Component = ( props ) => {
	const {
		StyledElements,
		Separators,
		Background,
		allowedBlocks = ALLOWED_BLOCKS,
		innerBlocks = undefined,
		onInnerBlocksChange,
		onInnerBlocksInput,
		templateLock: templateLockProp = undefined,
		customContainerProps = {},
		customInnerStyledElement = null,
		clientId,
	} = props;

	const { parentLock } = useSelect(
		( select ) => {
			const rootClientId =
				select( 'core/block-editor' ).getBlockRootClientId( clientId );
			return {
				parentLock:
					select( 'core/block-editor' ).getTemplateLock(
						rootClientId
					),
			};
		},
		[ clientId ]
	);

	let templateLock = props.dataHelper.getAttribute(
		'templateLock',
		templateLockProp
	);

	if ( isUndefined( templateLock ) ) {
		templateLock = parentLock;
	}

	templateLock = normalizeTemplateLock( templateLock );

	const containerRef = useRef();

	// const blockProps = useBlockProps();
	const innerBlocksProps = useKubioInnerBlockProps(
		{},
		{
			allowedBlocks,
			orientation: 'horizontal',
			value: innerBlocks,
			templateLock,
			renderAppender: false,
			onChange: onInnerBlocksChange,
			oninput: onInnerBlocksInput,
		}
	);

	return (
		<>
			<StyledElements.Container
				ref={ containerRef }
				{ ...customContainerProps }
			>
				{ Background }
				<Separators />
				{ ! customInnerStyledElement && (
					<StyledElements.Inner { ...innerBlocksProps } />
				) }
				{ !! customInnerStyledElement &&
				isFunction( customInnerStyledElement )
					? customInnerStyledElement(
							StyledElements,
							innerBlocksProps
					  )
					: customInnerStyledElement }
			</StyledElements.Container>
		</>
	);
};

const StylesMapper = ( props ) => {
	const { computed = {} } = props;
	const { layoutByMedia } = computed;
	const layoutHelper = new LayoutHelper( layoutByMedia );
	return {
		[ StylesEnum.CONTAINER ]: {
			className: () =>
				[
					computed.containerClass,
					...layoutHelper.getRowGapClasses(),
				].filter( Boolean ),
		},
		[ StylesEnum.INNER ]: {
			className: () => {
				let classes = [];
				classes = classes.concat(
					layoutHelper.getRowAlignClasses(),
					layoutHelper.getRowGapInnerClasses()
				);

				return classes;
			},
		},
	};
};

const computed = ( dataHelper, ownProps ) => {
	return {
		layoutByMedia: dataHelper.getPropByMedia( 'layout' ),
		containerClass: ownProps.containerClass,
	};
};

const RowCompose = compose(
	withRemoveOnEmptyInnerBlocks(),
	withColibriDataAutoSave( computed ),
	withStyledElements( StylesMapper ),
	withContainerBase()
);

const Row = RowCompose( Component );

export { Row };
