import {
	RangeWithUnitWithPath,
	ToolbarAlignControlWithPath,
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
} from '@kubio/controls';
import { useGlobalDataStyle, useInheritedTextAlign } from '@kubio/global-data';
import { useCallback, useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { plusCircle, fullHeight } from '@wordpress/icons';
import NamesOfBlocks from '../../blocks-list';
import { ElementsEnum } from '../elements';
import { ToolbarButton } from '@wordpress/components';

const { BUTTON_GROUP } = NamesOfBlocks;

export const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	const { DIRECTIONS, TYPES } = ToolbarAlignControlWithPath;
	const defaultTextAlign = useInheritedTextAlign();
	const { globalStyle } = useGlobalDataStyle();
	const hSpaceDefault = globalStyle.getPropInMedia( 'hSpace' );

	const labels = useMemo( () => {
		switch ( dataHelper.blockName ) {
			case BUTTON_GROUP:
				return {
					spacing: __( 'Space between buttons', 'kubio' ),
					add: __( 'Add button', 'kubio' ),
				};
			default:
				return {
					spacing: __( 'Space between links', 'kubio' ),
					add: __( 'Add link', 'kubio' ),
				};
		}
	}, [ dataHelper.blockName ] );

	const add = useCallback( () => {
		const children = dataHelper.withChildren();
		const lastChild = children[ children.length - 1 ];

		dataHelper.duplicate( {
			clientId: lastChild?.clientId,
			unlink: true,
			selectDuplicate: false,
		} );
	}, [ dataHelper ] );

	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ToolbarAlignControlWithPath
					path="textAlign"
					type="style"
					defaultValue={ defaultTextAlign }
					style={ ElementsEnum.SPACING }
					alignType={ TYPES.CONTAINER }
					alignDirection={ DIRECTIONS.HORIZONTAL }
				/>
				<ToolbarPopover label={ labels.spacing } icon={ fullHeight }>
					<RangeWithUnitWithPath
						label={ labels.spacing }
						type="prop"
						path="layout.hSpace"
						media={ 'auto' }
						defaultValue={ hSpaceDefault }
						min={ 0 }
						max={ 100 }
						capMax={ true }
						capMin={ true }
					/>
				</ToolbarPopover>
			</ToolbarRegion>
			<ToolbarRegion name="items">
				<ToolbarButton
					label={ labels.add }
					icon={ plusCircle }
					onClick={ add }
				/>
			</ToolbarRegion>
		</>
	);
} );
