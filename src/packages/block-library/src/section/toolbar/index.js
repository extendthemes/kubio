import {
	ToolbarBackgroundControl,
	triggerAnchoredToolbarFactory,
	ToolbarRegion,
} from '@kubio/controls';
import {
	isKubioEditor,
	useIsInButtonActionPage,
	useKubioDataHelper,
} from '@kubio/core';
import {
	isNavigationSwapSupported,
	useOpenSectionTemplateGallery,
} from '@kubio/utils';
import { ProMoreOptions } from '@kubio/pro';
import { ToolbarButton } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { useCallback } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import { replace as replaceIcon } from '@wordpress/icons';
import _ from 'lodash';
import NamesOfBlocks from '../../blocks-list';
import { ToolbarColumnsControl } from '../../row/toolbar';
import { elementsByName, SectionElementsEnum } from '../elements';
import { ContainerWidth } from './container-width';

const { HERO, HEADER, NAVIGATION, SECTION, FOOTER, CONTENT } = NamesOfBlocks;

const getSectionHeader = ( children ) => {
	return _.find( children, ( dataHelper ) => {
		if ( dataHelper.getProp( 'meta.isHeader' ) ) {
			return true;
		}
	} );
};

// the section's swap ( the Kubio Library on the section's area ), by the section's client id: the toolbar button, the
// section's cog and the canvas section switcher's See all ( a hero in a header replaces the whole header )
export const useSwapSectionOf = ( clientId ) => {
	const openTemplateGallery = useOpenSectionTemplateGallery();

	const { blockName, category } = useSelect(
		( select ) => {
			const { getBlockName, getBlockAttributes } =
				select( 'core/block-editor' );
			return {
				blockName: getBlockName( clientId ),
				category:
					getBlockAttributes( clientId )?.kubioAI?.meta?.category,
			};
		},
		[ clientId ]
	);
	const isInButtonActionPage = useIsInButtonActionPage( clientId );

	const { isSwappable, area, areaClientId } = useSelect(
		( select ) => {
			if ( ! isKubioEditor() || isInButtonActionPage ) {
				return {
					isSwappable: false,
					area: 'content',
					areaClientId: null,
				};
			}

			const { getBlock, getBlockParents } = select( 'core/block-editor' );
			const { getEditedPostType, getEditedPostId } =
				select( 'kubio/edit-site' );
			const postType = getEditedPostType();
			const isEditingTemplatePart = postType === 'wp_template_part';

			// a header / footer template part edited on its own: a design replaces its blocks, at the editor root
			if ( isEditingTemplatePart ) {
				const templatePartArea = select( 'core' ).getEditedEntityRecord(
					'postType',
					'wp_template_part',
					getEditedPostId()
				)?.area;
				const isSwappablePart = [ 'header', 'footer' ].includes(
					templatePartArea
				);

				return {
					isSwappable: isSwappablePart,
					area: isSwappablePart ? templatePartArea : 'content',
					areaClientId: isSwappablePart ? '' : null,
				};
			}

			const parents = getBlockParents( clientId ).map( ( parentId ) =>
				getBlock( parentId )
			);

			let detectedArea = 'content';
			let detectedClientId = null;

			const headerBlock = parents.find(
				( parent ) => parent.name === HEADER
			);
			const footerBlock = parents.find(
				( parent ) => parent.name === FOOTER
			);
			const contentBlock = parents.find(
				( parent ) => parent.name === 'core/content'
			);

			if ( headerBlock ) {
				detectedArea = 'header';
				detectedClientId = headerBlock.clientId;
			}

			if ( footerBlock ) {
				detectedArea = 'footer';
				detectedClientId = footerBlock.clientId;
			}

			if ( detectedArea === 'content' && contentBlock ) {
				detectedClientId = contentBlock.clientId;
			}

			return {
				area: detectedArea,
				areaClientId: detectedClientId,
				isSwappable: true,
			};
		},
		[ clientId, isInButtonActionPage ]
	);

	// a header's navigation swaps alone on a theme that asks for it ( kubio_change_navigation ), else the whole header
	const navigationSwapSupported = useSelect( isNavigationSwapSupported, [] );
	const isNavigation =
		navigationSwapSupported &&
		area === 'header' &&
		blockName === NAVIGATION;

	const onClick = useCallback( () => {
		// a header's navigation: the header designs, of which only the navigation is taken, in this one's place
		if ( isNavigation ) {
			openTemplateGallery( {
				area,
				action: {
					type: 'replace-navigation',
					navigationClientId: clientId,
				},
				notice: __(
					'Pick a navigation: it replaces the current one, the rest of the header stays.',
					'kubio'
				),
			} );
			return;
		}

		const replaceClientId = area === 'content' ? clientId : areaClientId;

		openTemplateGallery( {
			area,
			category,
			action: {
				name: 'replace',
				areaClientId,
				replaceClientId,
			},
		} );
	}, [
		area,
		areaClientId,
		category,
		clientId,
		isNavigation,
		openTemplateGallery,
	] );

	return { isSwappable, isNavigation, onSwap: onClick };
};

export const useSwapSection = ( dataHelper ) =>
	useSwapSectionOf( dataHelper.clientId );

export const SwapSectionButton = ( { dataHelper } ) => {
	const { isSwappable, isNavigation, onSwap } = useSwapSection( dataHelper );

	if ( ! isSwappable ) {
		return null;
	}

	return (
		<ToolbarButton
			icon={ replaceIcon }
			onClick={ onSwap }
			label={
				isNavigation
					? __( 'Swap navigation', 'kubio' )
					: __( 'Swap section', 'kubio' )
			}
		/>
	);
};

addFilter(
	'kubio.ExtraToolbarControl',
	'kubio/section/toolbar-swap-section-button',
	( OtherExtras ) => {
		return ( props ) => {
			const { dataHelper } = props;
			const blockName = dataHelper?.blockName;
			if (
				! [ HERO, HEADER, NAVIGATION, SECTION ].includes( blockName )
			) {
				return <OtherExtras { ...props } />;
			}

			if (
				blockName === SECTION &&
				! dataHelper.getParentClientId() &&
				dataHelper.hasDescendantOfType( CONTENT )
			) {
				return <OtherExtras { ...props } />;
			}

			// with the other extras ( the "other" block controls group, after the styling region )
			return (
				<>
					<SwapSectionButton { ...props } />
					<OtherExtras { ...props } />
				</>
			);
		};
	},
	5
);

const Toolbar = triggerAnchoredToolbarFactory( ( { dataHelper } ) => {
	const children = dataHelper.withChildren();
	const header = getSectionHeader( children );
	const firstRowClientId = _.first(
		children.filter( ( item ) => item.clientId !== header?.clientId )
	)?.clientId;

	const { dataHelper: rowDataHelper } = useKubioDataHelper( {
		clientId: firstRowClientId,
	} );

	const styledElement = _.get( elementsByName, SectionElementsEnum.OUTER );

	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ContainerWidth dataHelper={ dataHelper } />
				{ !! rowDataHelper && (
					<ToolbarColumnsControl dataHelper={ rowDataHelper } />
				) }
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<ToolbarBackgroundControl
					dataHelper={ dataHelper }
					styledElement={ styledElement }
					footer={
						<ProMoreOptions
							label={ __(
								'More background options available in PRO',
								'kubio'
							) }
							urlArgs={ {
								source: 'background',
								content: 'section-toolbar',
							} }
						/>
					}
				/>
			</ToolbarRegion>
		</>
	);
} );

export { Toolbar };
