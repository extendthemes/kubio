import { LoadingPlaceholder, SmallPlaceholder } from '@kubio/controls';
import {
	composeWithKubioDataAndStyle,
	getStyledElementBemClass,
	isKubioEditor,
	silentDispatch,
	useActiveMedia,
	useDeepMemo,
	withRemoveOnEmptyInnerBlocks,
} from '@kubio/core';
import { useGetGlobalSessionProp } from '@kubio/editor-data';
import { useBlockProps } from '@wordpress/block-editor';
import { Button, Flex, FlexItem } from '@wordpress/components';
import { compose } from '@wordpress/compose';
import { useDispatch, useSelect } from '@wordpress/data';
import { useEffect, useRef, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { check } from '@wordpress/icons';
import _, { merge, set } from 'lodash';
import isEqual from 'react-fast-compare';
import NamesOfBlocks from '../../../blocks-list';
import { useKubioInnerBlockProps } from '../../../common/hooks/use-kubio-inner-block-props';
import { Row } from '../../../row/component';
import { Content } from '../../../row/inspector/content';
import { Style } from '../../../row/inspector/style';
import { POST_ITEM_TEMPLATE_LABELS } from '../../hooks/const';
import { useKubioLoop } from '../../hooks/use-kubio-loop';
import { useMasonryJSComponent } from '../../hooks/use-masonry-js-component';
import { PostsFiltering } from '../../inspector/content';
import { QueryContextProvider } from '../../query-content-provider';
import { defaultLoopTemplates } from './default-item';
import { StylesEnum } from './elements';
import { LoopPreview } from './loop-preview';
import { NotFoundTextStyle } from './style';
import { Toolbar } from './toolbar';

const ALLOWED_BLOCKS = [ NamesOfBlocks.LOOP_ITEM ];

const LoopEdit = ( { loopProps: externalLoopProps = {}, ...props } ) => {
	const { clientId, dataHelper, setAttributes, attributes, context } = props;

	const updatedContext = useUpdatedContextData( {
		clientId,
		context,
	} );

	const mergedProps = useDeepMemo( () => {
		return {
			...props,
			context: updatedContext,
		};
	}, [ props, updatedContext ] );

	const blockPropsRef = useRef();
	const blockProps = useBlockProps( {
		ref: blockPropsRef,
	} );

	const loopRef = useRef();
	const loopProps = merge(
		{
			loopItemType: NamesOfBlocks.LOOP_ITEM,
			defaultQuery: {
				blockType: NamesOfBlocks.QUERY,
				attributes: {
					postType: 'post',
					perPage: 3,
				},
			},
			defaultLoopTemplates,
		},
		externalLoopProps
	);

	const activeMedia = useActiveMedia();

	const {
		isLoading,
		isEmpty,
		previewInnerBlocks,
		entities,
		isEditingTemplate,
		toggleIsEditingTemplate,
		kind,
	} = useKubioLoop( mergedProps, loopProps );

	const innerBlockProps = useKubioInnerBlockProps();

	// ensure equal width columns in loop block
	// some converted data ( for demos sites especially ) does not have the equalWidth prop set
	useEffect( () => {
		if ( dataHelper.getProp( 'layout.equalWidth' ) !== true ) {
			silentDispatch(
				() =>
					setAttributes( {
						kubio: {
							...set(
								attributes.kubio,
								'props.layout.equalWidth',
								true
							),
						},
					} ),
				true
			);
		}
	}, [] );

	// the loop's layout for its items ( the row layout their column classes come from ): the preview renders them in a
	// row of its own registry, whose data is not the loop's. equalWidth as the effect above makes it ( PHP renders the
	// items from the loop block's layout too )
	const layoutByMedia = dataHelper.getPropByMedia( 'layout' );
	const loopLayoutByMedia = useDeepMemo(
		() =>
			Object.fromEntries(
				Object.entries( layoutByMedia || {} ).map(
					( [ media, layout ] ) => [
						media,
						{ ...layout, equalWidth: true },
					]
				)
			),
		[ layoutByMedia ]
	);

	const contextData = useDeepMemo(
		() => ( {
			loopLayoutByMedia,
			entities,
			isEditingTemplate,
			toggleIsEditingTemplate,
			queryLoopClientId: clientId,
			previewInnerBlocks,
		} ),
		[
			loopLayoutByMedia,
			entities,
			isEditingTemplate,
			toggleIsEditingTemplate,
			clientId,
			previewInnerBlocks,
		]
	);

	const [ editorRefreshedToken, setEditorRefreshedToken ] = useState( 0 );
	const isEditorReady = useGetGlobalSessionProp( 'ready', false );
	const editorReadyTimeout = useRef();
	useEffect( () => {
		if ( isEditorReady ) {
			editorReadyTimeout.current = setTimeout( () => {
				// eslint-disable-next-line no-restricted-syntax -- a refresh token, not an id
				setEditorRefreshedToken( Math.random() );
			}, 1000 );
		}
		return () => {
			clearTimeout( editorReadyTimeout.current );
		};
	}, [ isEditorReady ] );

	const kubioHash = mergedProps?.attributes?.kubio?.hash;

	const masonryOpts = useDeepMemo(
		() => ( {
			isLoading,
			targetSelector:
				'.kubio-loop-preview-block-list > .wp-block-kubio-row > .' + // only target the query item wrapper
				getStyledElementBemClass( NamesOfBlocks.ROW, StylesEnum.INNER ),
			forceDisable: isEditingTemplate,
			refreshDeps: {
				activeMedia,
				kubioHash,
				isEditingTemplate,
				editorRefreshedToken,
			},
			loopRef,
		} ),
		[
			isLoading,
			isEditingTemplate,
			loopRef,
			kubioHash,
			activeMedia,
			editorRefreshedToken,
		]
	);

	const { isEnabled: isMasonryEnable, jsComponentProps } =
		useMasonryJSComponent( mergedProps, masonryOpts );

	const { selectBlock } = useDispatch( 'core/block-editor' );

	const onPreviewLoopClicked = ( event ) => {
		event.preventDefault();
		event.stopPropagation();
		selectBlock( clientId );
	};

	let content = null;

	const [ isNotFoundPreviewed, setIsNotFoundPreviewed ] = useState( false );

	useEffect( () => {
		if ( ! isKubioEditor() ) {
			toggleIsEditingTemplate( false );
		}
	}, [ activeMedia ] );

	if ( isLoading ) {
		content = (
			<div
				ref={ blockPropsRef }
				{ ...blockProps }
				data-kubio="kubio-loading-loop"
			>
				<LoadingPlaceholder />
			</div>
		);
	} else if ( isNotFoundPreviewed ) {
		const notFoundElement = ( StyledElements ) => (
			<StyledElements.Inner>
				<h2 className="kubio-empty-query-result">
					<span
						dangerouslySetInnerHTML={ {
							__html: (
								attributes?.notFound ??
								__( 'No {post_title} found!', 'kubio' )
							).replace(
								'{post_title}',
								kind?.label ?? __( 'Post', 'kubio' )
							),
						} }
					/>
				</h2>
			</StyledElements.Inner>
		);
		content = (
			<Row
				{ ...mergedProps }
				allowedBlocks={ ALLOWED_BLOCKS }
				templateLock={ 'all' }
				skipRemoveOnEmpty={ true }
				customInnerStyledElement={ notFoundElement }
			/>
		);
	} else if ( isEmpty ) {
		content = (
			<div
				ref={ blockPropsRef }
				{ ...blockProps }
				data-kubio="kubio-no-item-loop"
			>
				<SmallPlaceholder
					message={ __( 'No results found.', 'kubio' ) }
				/>
			</div>
		);
	} else if ( isEditingTemplate ) {
		content = (
			<div className={ 'kubio-loop-editing-wrapper' }>
				<Flex justify={ 'center' }>
					<FlexItem>
						<h4 className={ 'kubio-ui-reset' }>
							{ sprintf(
								// translators: %s is the post title
								__(
									'Currently editing the "%s" item template',
									'kubio'
								),
								POST_ITEM_TEMPLATE_LABELS[ isEditingTemplate ]
							) }
						</h4>
					</FlexItem>
				</Flex>
				<Row
					{ ...mergedProps }
					allowedBlocks={ ALLOWED_BLOCKS }
					templateLock={ 'all' }
					skipRemoveOnEmpty={ true }
					customContainerProps={ jsComponentProps }
				/>
				<Flex justify={ 'center' }>
					<FlexItem>
						<Button
							onClick={ () => toggleIsEditingTemplate( false ) }
							isPrimary
							icon={ check }
						>
							{ __( 'Done', 'kubio' ) }
						</Button>
					</FlexItem>
				</Flex>
			</div>
		);
	} else {
		const wrapperProps = {
			ref: blockPropsRef,
			...blockProps,
			...jsComponentProps,

			'data-kubio': 'kubio-preview-loop',
			onClick: onPreviewLoopClicked,
		};
		content = (
			<div { ...wrapperProps }>
				<LoopPreview
					blocks={ previewInnerBlocks }
					providerData={ contextData }
					loopAttributes={ attributes }
				/>
				{
					// in default editor force display hidden inner blocks - fix  BlockPopover issue ownerDocument detection issue
					! isKubioEditor() && (
						<div
							{ ...innerBlockProps }
							style={ { display: 'none' } }
						/>
					)
				}
			</div>
		);
	}

	const useMainQuery = mergedProps.context.useMainQuery;

	return (
		<QueryContextProvider { ...contextData }>
			<Toolbar />
			<Content
				onlyEqualWidth={ true }
				afterComponent={ <PostsFiltering { ...mergedProps } /> }
				supportsEqualHeightColumns={ ! isMasonryEnable }
				supportsHorizontalPosition={ ! isMasonryEnable }
			/>

			<Style
				afterBackgroundSection={
					<>
						{ useMainQuery && (
							<NotFoundTextStyle
								isPreviewed={ isNotFoundPreviewed }
								toggleIsPreviewed={ setIsNotFoundPreviewed }
							/>
						) }
					</>
				}
			/>
			<div ref={ loopRef }>{ content }</div>
		</QueryContextProvider>
	);
};

//this withSelect is used to get the query and useManinQuery attributes from the parent. These attributes are passed as
//context but the changes are not so reactive. Sometimes changes are detected only after 5-10 seconds. So we get the changes
//in this withSelect because when the query value changes some refreshes will happen on this block and the withSelect will
//run and get the updated value of its parent that stores the query data.
const useUpdatedContextData = ( { clientId, context } ) => {
	const contextRef = useRef();
	const updatedContext = useSelect(
		( select ) => {
			const { getBlock, getBlockRootClientId } =
				select( 'core/block-editor' );

			const parentId = getBlockRootClientId( clientId );
			const queryBlock = getBlock( parentId );

			const { attributes: queryAttributes = {} } = queryBlock || {};

			const { query, useMainQuery } = queryAttributes;
			const queryContext = {
				query,
				useMainQuery,
			};
			const newContext = _.merge( {}, context, queryContext );

			if ( ! isEqual( contextRef.current, newContext ) ) {
				contextRef.current = newContext;
			}

			return contextRef.current;
		},
		[ context ]
	);

	return updatedContext;
};
const edit = compose(
	withRemoveOnEmptyInnerBlocks(),
	composeWithKubioDataAndStyle
)( LoopEdit );

export { edit };
