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
import { useDispatch, withSelect } from '@wordpress/data';
import { useEffect, useRef, useState } from '@wordpress/element';
import { sprintf, __ } from '@wordpress/i18n';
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

const ALLOWED_BLOCKS = [ NamesOfBlocks.LOOP_ITEM ];

const LoopEdit = ( { loopProps: externalLoopProps = {}, ...props } ) => {
	const blockProps = useBlockProps();
	const { clientId, dataHelper, setAttributes, attributes } = props;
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
	} = useKubioLoop( props, loopProps );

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

	const contextData = useDeepMemo(
		() => ( {
			entities,
			isEditingTemplate,
			toggleIsEditingTemplate,
			queryLoopClientId: clientId,
			previewInnerBlocks,
		} ),
		[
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
				setEditorRefreshedToken( Math.random() );
			}, 1000 );
		}
		return () => {
			clearTimeout( editorReadyTimeout.current );
		};
	}, [ isEditorReady ] );

	const kubioHash = props?.attributes?.kubio?.hash;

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
		useMasonryJSComponent( props, masonryOpts );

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
			<div { ...blockProps } data-kubio="kubio-loading-loop">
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
				{ ...props }
				allowedBlocks={ ALLOWED_BLOCKS }
				templateLock={ 'all' }
				skipRemoveOnEmpty={ true }
				customInnerStyledElement={ notFoundElement }
			/>
		);
	} else if ( isEmpty ) {
		content = (
			<div { ...blockProps } data-kubio="kubio-no-item-loop">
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
					{ ...props }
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

	const useMainQuery = props.context.useMainQuery;

	return (
		<QueryContextProvider { ...contextData }>
			<Content
				onlyEqualWidth={ true }
				afterComponent={ <PostsFiltering { ...props } /> }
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

const edit = compose(
	withRemoveOnEmptyInnerBlocks(),
	//this withSelect is used to get the query and useManinQuery attributes from the parent. These attributes are passed as
	//context but the changes are not so reactive. Sometimes changes are detected only after 5-10 seconds. So we get the changes
	//in this withSelect because when the query value changes some refreshes will happen on this block and the withSelect will
	//run and get the updated value of its parent that stores the query data.
	withSelect( ( select, { clientId, context } ) => {
		const { getBlock, getBlockParents, getBlockRootClientId } =
			select( 'core/block-editor' );

		const parentId = getBlockRootClientId( clientId );
		const queryBlock = getBlock( parentId );

		const { attributes: queryAttributes = {} } = queryBlock || {};

		const { query, useMainQuery } = queryAttributes;
		const updatedContext = {
			query,
			useMainQuery,
		};
		const newContext = _.merge( {}, context, updatedContext );
		const contextRef = useRef( newContext );
		if ( ! isEqual( contextRef.current, newContext ) ) {
			contextRef.current = newContext;
		}
		//use ref to return the same object when no changes are occurring to stop unnecessary refreshes
		return {
			context: contextRef.current,
		};
	} ),
	composeWithKubioDataAndStyle
)( LoopEdit );

export { edit };
