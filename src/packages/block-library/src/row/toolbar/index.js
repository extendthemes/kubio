import { ProMoreOptions } from '@kubio/pro';
import { __ } from '@wordpress/i18n';
import {
	ToolbarBackgroundControl,
	toolbarFactory,
	ToolbarRegion,
} from '@kubio/controls';
import { useSelect } from '@wordpress/data';
import { get } from 'lodash';
import NamesOfBlocks from '../../blocks-list';
import { elementsByName, StylesEnum } from '../elements';
import { AddNewColumn } from './add-new-column';
import { BlockSettingsControls } from './block-settings-controls';
import { EqualColumnsToggle } from './equal-columns-toggle';
import { ReorderBlocksControls } from './reorder-blocks-controls';

// ownId: the selected block when the toolbar isn't the row's own ( a column shows its row's columns control )
export const ToolbarColumnsControl = ( { dataHelper, ownId } ) => {
	const { canInsertBlockType } = useSelect(
		( select ) => select( 'core/block-editor' ),
		[]
	);

	if ( ! dataHelper ) {
		return null;
	}

	const canInsert = canInsertBlockType(
		NamesOfBlocks.COLUMN,
		dataHelper.clientId
	);

	return (
		<>
			<EqualColumnsToggle dataHelper={ dataHelper } />
			{ canInsert && (
				<AddNewColumn dataHelper={ dataHelper } ownId={ ownId } />
			) }
		</>
	);
};

const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	const bgStyledElement = get( elementsByName, StylesEnum.CONTAINER );

	return (
		<>
			<ToolbarRegion name="lead">
				<ReorderBlocksControls dataHelper={ dataHelper } />
			</ToolbarRegion>
			<ToolbarRegion name="alignLayout">
				<ToolbarColumnsControl dataHelper={ dataHelper } />
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<ToolbarBackgroundControl
					dataHelper={ dataHelper }
					styledElement={ bgStyledElement }
					footer={
						<ProMoreOptions
							label={ __(
								'More background options available in PRO',
								'kubio'
							) }
							urlArgs={ {
								source: 'background',
								content: 'row-toolbar',
							} }
						/>
					}
				/>
			</ToolbarRegion>
			{ !! dataHelper.withParent() && (
				<BlockSettingsControls dataHelper={ dataHelper } />
			) }
		</>
	);
} );

export { Toolbar };
