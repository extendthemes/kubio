import {
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__experimentalLinkControl,
	BlockEditorKeyboardShortcuts,
	BlockEditorProvider,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__unstableUseMouseMoveTypingReset as useMouseMoveTypingReset,
} from '@wordpress/block-editor';
import { compose, createHigherOrderComponent } from '@wordpress/compose';
import { useEntityBlockEditor } from '@wordpress/core-data';
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback, memo } from '@wordpress/element';
import { STORE_KEY } from '../../store/constants';
import AdvancedBlockInspector from '../advanced-block-inspector';
import { useAIInit } from '../ai/hooks/use-ai-init';
import { SidebarInspectorFill } from '../inspector-slot-fill';
import NavigateToLink from '../navigate-to-link';
import { Iframe } from './iframe';
import { IframeContent } from './iframe-content';
import { IframeWrapper } from './iframe-wrapper';
import { useSiteEditorSettings } from './use-site-editor-settings';
import { iframeStyle } from './utils';

const withCurrentEditorEntity = createHigherOrderComponent(
	( WrappedComponent ) => ( ownProps ) => {
		const { templateType, page, deviceType, templateId } = useSelect(
			( select ) => {
				const {
					getTemplateType,
					getTemplateId,
					getPage,
					__experimentalGetPreviewDeviceType,
				} = select( STORE_KEY );
				return {
					templateType: getTemplateType(),
					templateId: getTemplateId(),
					page: getPage(),
					deviceType: __experimentalGetPreviewDeviceType(),
				};
			},
			[]
		);

		const settings = useSiteEditorSettings();

		const newProps = {
			settings,
			templateType,
			page,
			deviceType,
			templateId,
		};

		return page || templateType ? (
			<WrappedComponent { ...ownProps } { ...newProps } />
		) : null;
	},
	'currentEditorEntity'
);

function FSEThemeBlockEditor( {
	settings,
	templateType,
	page,
	deviceType,
	templateId,
} ) {
	useAIInit();

	const [ blocks, onInput, onChange ] = useEntityBlockEditor(
		'postType',
		templateType,
		{ id: templateId }
	);

	const { setPage } = useDispatch( STORE_KEY );

	const ref = useMouseMoveTypingReset();

	const { styles = '', scripts = '' } = useSelect( ( select ) => {
		return (
			select( 'core/block-editor' ).getSettings()
				?.__unstableResolvedAssets || {}
		);
	}, [] );

	const headHTML = styles + iframeStyle + scripts;

	const iframe = useCallback(
		( mergedRefs ) => (
			<Iframe headHTML={ headHTML } ref={ ref } contentRef={ mergedRefs }>
				<IframeContent />
			</Iframe>
		),
		[ headHTML, ref ]
	);

	return (
		<BlockEditorProvider
			settings={ settings }
			value={ blocks }
			onInput={ onInput }
			onChange={ onChange }
			useSubRegistry={ false }
		>
			<BlockEditorKeyboardShortcuts />
			<__experimentalLinkControl.ViewerFill>
				{ useCallback(
					( fillProps ) => (
						<NavigateToLink
							{ ...fillProps }
							activePage={ page }
							onActivePageChange={ setPage }
						/>
					),
					[ page ]
				) }
			</__experimentalLinkControl.ViewerFill>
			<SidebarInspectorFill>
				<AdvancedBlockInspector />
			</SidebarInspectorFill>
			<IframeWrapper deviceType={ deviceType } iframe={ iframe } />
		</BlockEditorProvider>
	);
}

export default compose( withCurrentEditorEntity, memo )( FSEThemeBlockEditor );
