import {
	ToolbarBackgroundControl,
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
} from '@kubio/controls';
import { layoutIcon } from '@kubio/icons';
import { ToolbarButton } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { ProMoreOptions } from '@kubio/pro';
import { pencil } from '@wordpress/icons';
import { get } from 'lodash';
import {
	ColumnElementsEnum,
	elementsByName,
} from '../../../../column/elements';
import { ColumnVerticalAlignControl } from '../../../../column/inspector/content/layout';
import { ColumnInnerSpacingControls } from '../../../../column/inspector/content/spacing';

/**
 * The loop item toolbar, shown while its item template is edited: done editing, the item's own layout ( the columns per
 * row stay on the posts list Layout ) and its background, like the column inspector of the item.
 *
 * @param {Object}   props
 * @param {string}   props.isEditingTemplate       the slug of the item template being edited
 * @param {Function} props.toggleIsEditingTemplate
 * @param {string}   props.slug
 * @param {Object}   props.dataHelper
 */
const LoopItemToolbar = toolbarFactory(
	( { isEditingTemplate, toggleIsEditingTemplate, slug, dataHelper } ) => {
		const label = isEditingTemplate
			? __( 'Done editing', 'kubio' )
			: __( 'Edit item', 'kubio' );

		const onClick = () => {
			if ( isEditingTemplate ) {
				toggleIsEditingTemplate( false );
			} else {
				toggleIsEditingTemplate( slug );
			}
		};

		return (
			<>
				<ToolbarRegion name="lead">
					<ToolbarButton
						icon={ pencil }
						label={ label }
						onClick={ onClick }
						isPressed={ !! isEditingTemplate }
					/>
				</ToolbarRegion>
				<ToolbarRegion name="alignLayout">
					<ToolbarPopover
						label={ __( 'Layout', 'kubio' ) }
						icon={ layoutIcon }
					>
						<ColumnVerticalAlignControl />
						<ColumnInnerSpacingControls />
					</ToolbarPopover>
				</ToolbarRegion>
				<ToolbarRegion name="styling">
					<ToolbarBackgroundControl
						dataHelper={ dataHelper }
						styledElement={ get(
							elementsByName,
							ColumnElementsEnum.INNER
						) }
						footer={
							<ProMoreOptions
								label={ __(
									'More background options available in PRO',
									'kubio'
								) }
								urlArgs={ {
									source: 'background',
									content: 'posts-item-toolbar',
								} }
							/>
						}
					/>
				</ToolbarRegion>
			</>
		);
	}
);

export { LoopItemToolbar };
